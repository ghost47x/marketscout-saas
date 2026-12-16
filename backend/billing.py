
import os
import hashlib
from pathlib import Path

import stripe
from dotenv import load_dotenv
from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Request
)
from psycopg import Error as DatabaseError
from starlette.concurrency import run_in_threadpool

from database import get_db_connection
from auth import get_current_user
from subscription_sync import sync_subscription

load_dotenv(Path(__file__).parent / ".env")

router = APIRouter(
    prefix="/api/billing",
    tags=["Billing"]
)

STRIPE_SECRET_KEY = os.getenv("STRIPE_SECRET_KEY", "")
STRIPE_PRICE_ID = os.getenv("STRIPE_PRICE_ID", "")
# FRONTEND_URL may be a comma-separated list; Stripe redirects use the first.
FRONTEND_URL = os.getenv(
    "FRONTEND_URL",
    "http://localhost:3000"
).split(",")[0].strip().rstrip("/")


# Create Checkout with duplicate protection
@router.post("/checkout")
def create_checkout(
    user: dict = Depends(get_current_user)
):
    if not STRIPE_SECRET_KEY.startswith(
        ("sk_test_", "rk_test_", "rkcs_test_")
    ):
        raise HTTPException(
            status_code=503,
            detail="Stripe test key is not configured"
        )

    if not STRIPE_PRICE_ID.startswith("price_"):
        raise HTTPException(
            status_code=503,
            detail="Stripe Price ID is not configured"
        )

    client = stripe.StripeClient(STRIPE_SECRET_KEY)
    user_id = str(user["id"])

    try:
        with get_db_connection() as conn:
            with conn.transaction():
                with conn.cursor() as cur:

                    # Prevent simultaneous checkout requests
                    cur.execute("""
                        SELECT pg_advisory_xact_lock(
                            hashtext('marketscout.checkout'),
                            hashtext(%s)
                        );
                    """, (user_id,))

                    # Check existing subscription
                    cur.execute("""
                        SELECT
                            stripe_subscription_id,
                            status
                        FROM public.subscriptions
                        WHERE user_id = %s;
                    """, (user_id,))

                    existing = cur.fetchone()

                    if existing and existing[
                        "stripe_subscription_id"
                    ]:
                        raise HTTPException(
                            status_code=409,
                            detail=(
                                "You already have a subscription "
                                "on record."
                            )
                        )

                    # Check Stripe for earlier sessions
                    sessions = client.v1.checkout.sessions.list({
                        "limit": 100
                    })

                    open_sessions = []
                    last_expired = None

                    for previous in sessions.auto_paging_iter():

                        data = previous.to_dict()

                        metadata = data.get("metadata") or {}

                        if metadata.get("user_id") != user_id:
                            continue

                        if data.get("mode") != "subscription":
                            continue

                        if data.get("livemode"):
                            continue

                        if data.get("status") == "complete":
                            raise HTTPException(
                                status_code=409,
                                detail=(
                                    "Checkout already completed. "
                                    "Refresh your dashboard."
                                )
                            )

                        if data.get("status") == "open":
                            open_sessions.append(data)

                        elif data.get("status") == "expired":
                            if (
                                last_expired is None
                                or (
                                    data["created"],
                                    data["id"]
                                ) > (
                                    last_expired["created"],
                                    last_expired["id"]
                                )
                            ):
                                last_expired = data

                        else:
                            raise HTTPException(
                                status_code=409,
                                detail="Checkout status uncertain."
                            )

                    # Do not create another session
                    # if multiple older sessions exist
                    if len(open_sessions) > 1:
                        raise HTTPException(
                            status_code=409,
                            detail=(
                                "Multiple checkout sessions exist. "
                                "Please contact support."
                            )
                        )

                    # Reuse unfinished Checkout
                    if open_sessions:
                        existing_url = open_sessions[0].get("url")

                        if not existing_url:
                            raise HTTPException(
                                status_code=409,
                                detail="Checkout is still processing."
                            )

                        return {
                            "checkout_url": existing_url
                        }

                    # Generate a stable key for safe retries
                    previous_id = (
                        last_expired["id"]
                        if last_expired
                        else "first"
                    )

                    attempt = (
                        f"{user_id}:{previous_id}"
                    )

                    idempotency_key = hashlib.sha256(
                        attempt.encode()
                    ).hexdigest()

                    # Create a new Checkout session
                    session = (
                        client.v1.checkout.sessions.create(
                            {
                                "mode": "subscription",

                                "allowed_payment_method_types": [
                                    "card"
                                ],

                                "line_items": [{
                                    "price": STRIPE_PRICE_ID,
                                    "quantity": 1
                                }],

                                "customer_email": user["email"],

                                "client_reference_id": user_id,

                                "metadata": {
                                    "user_id": user_id
                                },

                                "subscription_data": {
                                    "metadata": {
                                        "user_id": user_id
                                    }
                                },

                                "success_url": (
                                    f"{FRONTEND_URL}/dashboard"
                                    "?checkout=success"
                                ),

                                "cancel_url": (
                                    f"{FRONTEND_URL}/dashboard"
                                    "?checkout=cancelled"
                                )
                            },
                            options={
                                "idempotency_key": idempotency_key
                            }
                        )
                    )

                    if not session.url:
                        raise HTTPException(
                            status_code=409,
                            detail="Checkout is unavailable."
                        )

                    return {
                        "checkout_url": session.url
                    }

    except HTTPException:
        raise

    except stripe.StripeError as e:
        print("Stripe error:", type(e).__name__)
        print("Stripe code:", getattr(e, "code", None))
        print("Stripe message:", str(e))

        raise HTTPException(
            status_code=502,
            detail="Unable to create Stripe Checkout session"
        )

    except DatabaseError:
        raise HTTPException(
            status_code=503,
            detail="Unable to verify subscription"
        )


# Stripe webhook
@router.post("/webhook")
async def stripe_webhook(request: Request):

    webhook_secret = os.getenv(
        "STRIPE_WEBHOOK_SECRET", ""
    )

    if not webhook_secret.startswith("whsec_"):
        raise HTTPException(
            status_code=503,
            detail="Webhook secret not configured"
        )

    payload = await request.body()

    signature = request.headers.get(
        "stripe-signature", ""
    )

    try:
        event = stripe.Webhook.construct_event(
            payload,
            signature,
            webhook_secret
        )

    except (
        ValueError,
        stripe.SignatureVerificationError
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid webhook signature"
        )

    event = event.to_dict()

    if event.get("livemode"):
        raise HTTPException(
            status_code=400,
            detail="Live events not supported"
        )

    event_type = event["type"]
    data = event["data"]["object"]

    print("Stripe event received:", event_type)

    subscription_id = None

    if event_type == "checkout.session.completed":
        if data.get("mode") == "subscription":
            subscription_id = data.get("subscription")

    elif event_type in (
        "customer.subscription.created",
        "customer.subscription.updated",
        "customer.subscription.deleted"
    ):
        subscription_id = data["id"]

    elif event_type in (
        "invoice.paid",
        "invoice.payment_failed"
    ):
        parent = data.get("parent") or {}
        details = parent.get("subscription_details") or {}

        subscription_id = (
            details.get("subscription")
            or data.get("subscription")
        )

    if subscription_id:
        await run_in_threadpool(
            sync_subscription,
            subscription_id
        )

    return {"received": True}


# Retrieve membership status
@router.get("/status")
def get_subscription_status(
    user: dict = Depends(get_current_user)
):
    with get_db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("""
                SELECT
                    status,
                    current_period_end,
                    cancel_at_period_end,
                    (
                        status = 'active'
                        AND current_period_end > NOW()
                        AND stripe_price_id = %s
                    ) AS is_pro
                FROM public.subscriptions
                WHERE user_id = %s
            """, (STRIPE_PRICE_ID, user["id"]))

            subscription = cur.fetchone()

    if not subscription:
        return {
            "plan": "free",
            "is_pro": False,
            "status": "inactive"
        }

    is_pro = bool(subscription["is_pro"])

    return {
        "plan": "pro" if is_pro else "free",
        "is_pro": is_pro,
        "status": subscription["status"],
        "current_period_end":
            subscription["current_period_end"],
        "cancel_at_period_end":
            subscription["cancel_at_period_end"]
    }

# Manage subscription renewal
def update_subscription_renewal(user, cancel):

    if not STRIPE_SECRET_KEY.startswith(
        ("sk_test_", "rk_test_", "rkcs_test_")
    ):
        raise HTTPException(
            status_code=503,
            detail="Stripe test key required"
        )

    with get_db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("""
                SELECT stripe_subscription_id
                FROM public.subscriptions
                WHERE user_id = %s
                AND stripe_price_id = %s
            """, (user["id"], STRIPE_PRICE_ID))

            record = cur.fetchone()

    if not record or not record["stripe_subscription_id"]:
        raise HTTPException(
            status_code=404,
            detail="No subscription found"
        )

    subscription_id = record["stripe_subscription_id"]
    client = stripe.StripeClient(STRIPE_SECRET_KEY)

    try:
        subscription = (
            client.v1.subscriptions
            .retrieve(subscription_id)
            .to_dict()
        )

        metadata = subscription.get("metadata") or {}

        if (
            subscription["livemode"]
            or metadata.get("user_id") != str(user["id"])
        ):
            raise HTTPException(
                status_code=403,
                detail="Subscription access denied"
            )

        if subscription["status"] != "active":
            raise HTTPException(
                status_code=409,
                detail="Subscription is not active"
            )

        if not any(
            item["price"]["id"] == STRIPE_PRICE_ID
            for item in subscription["items"]["data"]
        ):
            raise HTTPException(
                status_code=409,
                detail="Subscription price mismatch"
            )

        updated = client.v1.subscriptions.update(
            subscription_id,
            {
                "cancel_at_period_end": cancel
            }
        )

        if not sync_subscription(subscription_id):
            raise HTTPException(
                status_code=503,
                detail="Subscription synchronization pending"
            )

        return {
            "success": True,
            "cancel_at_period_end":
                updated.cancel_at_period_end,
            "message": (
                "Subscription will end after the current billing period."
                if cancel else
                "Automatic renewal restored."
            )
        }

    except stripe.StripeError as e:
        print("Subscription error:", type(e).__name__)

        raise HTTPException(
            status_code=502,
            detail="Unable to update subscription"
        )


# Cancel automatic renewal
@router.post("/cancel")
def cancel_subscription(
    user: dict = Depends(get_current_user)
):
    return update_subscription_renewal(user, True)


# Restore automatic renewal
@router.post("/resume")
def resume_subscription(
    user: dict = Depends(get_current_user)
):
    return update_subscription_renewal(user, False)
