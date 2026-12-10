
import os
from datetime import datetime, timezone
from pathlib import Path
from uuid import UUID

import stripe
from dotenv import load_dotenv

from database import get_db_connection

load_dotenv(Path(__file__).parent / ".env")

STRIPE_SECRET_KEY = os.getenv("STRIPE_SECRET_KEY", "")
STRIPE_PRICE_ID = os.getenv("STRIPE_PRICE_ID", "")


def get_stripe_client():
    if not STRIPE_SECRET_KEY.startswith(
        ("sk_test_", "rk_test_", "rkcs_test_")
    ):
        raise RuntimeError("Stripe test key required")

    return stripe.StripeClient(STRIPE_SECRET_KEY)


def sync_subscription(subscription_id):

    client = get_stripe_client()

    with get_db_connection() as conn:
        with conn.cursor() as cur:

            cur.execute(
                "SELECT pg_advisory_xact_lock(hashtext(%s))",
                (subscription_id,)
            )

            subscription = (
                client.v1.subscriptions
                .retrieve(subscription_id)
                .to_dict()
            )

            if subscription["livemode"]:
                return False

            user_id = subscription.get(
                "metadata", {}
            ).get("user_id")

            if not user_id:
                return False

            try:
                user_id = str(UUID(user_id))
            except ValueError:
                return False

            items = subscription["items"]["data"]

            item = next(
                (
                    item for item in items
                    if item["price"]["id"] == STRIPE_PRICE_ID
                ),
                None
            )

            if item is None:
                return False

            period_end = item.get("current_period_end")

            if period_end:
                period_end = datetime.fromtimestamp(
                    period_end, tz=timezone.utc
                )

            cur.execute(
                "SELECT id FROM auth.users WHERE id = %s",
                (user_id,)
            )

            if not cur.fetchone():
                return False

            cur.execute("""
                INSERT INTO public.subscriptions (
                    user_id,
                    stripe_customer_id,
                    stripe_subscription_id,
                    stripe_price_id,
                    status,
                    current_period_end,
                    cancel_at_period_end
                )
                VALUES (%s, %s, %s, %s, %s, %s, %s)

                ON CONFLICT (user_id) DO UPDATE SET
                    stripe_customer_id =
                        EXCLUDED.stripe_customer_id,
                    stripe_subscription_id =
                        EXCLUDED.stripe_subscription_id,
                    stripe_price_id =
                        EXCLUDED.stripe_price_id,
                    status = EXCLUDED.status,
                    current_period_end =
                        EXCLUDED.current_period_end,
                    cancel_at_period_end =
                        EXCLUDED.cancel_at_period_end,
                    updated_at = NOW()

                WHERE subscriptions.stripe_subscription_id
                    IS NULL
                OR subscriptions.stripe_subscription_id =
                    EXCLUDED.stripe_subscription_id

            """, (
                user_id,
                subscription["customer"],
                subscription["id"],
                STRIPE_PRICE_ID,
                subscription["status"],
                period_end,
                subscription.get(
                    "cancel_at_period_end", False
                )
            ))

            if cur.rowcount == 0:
                print("Skipped conflicting subscription")
                return False

        conn.commit()

    print(
        "Subscription synchronized:",
        subscription["status"]
    )

    return True


if __name__ == "__main__":
    client = get_stripe_client()

    subscriptions = client.v1.subscriptions.list({
        "status": "all",
        "limit": 100
    })

    count = 0

    for subscription in subscriptions.auto_paging_iter():
        if sync_subscription(subscription.id):
            count += 1

    print("Total subscriptions synchronized:", count)
