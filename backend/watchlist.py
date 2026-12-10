
from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Path,
    Response
)
from psycopg.errors import ForeignKeyViolation

from database import get_db_connection
from auth import get_current_user
from subscription_sync import STRIPE_PRICE_ID

router = APIRouter(
    prefix="/api/watchlist",
    tags=["Watchlist"]
)

FREE_WATCHLIST_LIMIT = 5


# Retrieve the current user's saved products
@router.get("")
def get_watchlist(
    user: dict = Depends(get_current_user)
):
    try:
        with get_db_connection() as conn:
            with conn.cursor() as cursor:
                cursor.execute("""
                    SELECT product_id
                    FROM public.watchlists
                    WHERE user_id = %s
                    ORDER BY created_at DESC;
                """, (user["id"],))

                records = cursor.fetchall()

        return {
            "product_ids": [
                record["product_id"]
                for record in records
            ]
        }

    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Failed to retrieve watchlist"
        )


# Save a product
@router.put("/{product_id}")
def save_product(
    product_id: int = Path(
        gt=0,
        le=9223372036854775807
    ),
    user: dict = Depends(get_current_user)
):
    try:
        with get_db_connection() as conn:
            with conn.cursor() as cursor:

                # Prevent simultaneous requests
                # from bypassing the watchlist limit
                cursor.execute("""
                    SELECT pg_advisory_xact_lock(
                        hashtext('marketscout.watchlist'),
                        hashtext(%s)
                    );
                """, (str(user["id"]),))

                # Check if product is already saved
                cursor.execute("""
                    SELECT product_id
                    FROM public.watchlists
                    WHERE user_id = %s
                    AND product_id = %s;
                """, (user["id"], product_id))

                if cursor.fetchone():
                    return {
                        "message": "Product already saved",
                        "product_id": product_id,
                        "saved": True
                    }

                # Check subscription status
                cursor.execute("""
                    SELECT EXISTS (
                        SELECT 1
                        FROM public.subscriptions
                        WHERE user_id = %s
                        AND status = 'active'
                        AND current_period_end > NOW()
                        AND stripe_price_id = %s
                    ) AS is_pro;
                """, (user["id"], STRIPE_PRICE_ID))

                is_pro = (
                    STRIPE_PRICE_ID.startswith("price_")
                    and bool(cursor.fetchone()["is_pro"])
                )

                # Enforce Free Plan limit
                if not is_pro:
                    cursor.execute("""
                        SELECT COUNT(*) AS total
                        FROM public.watchlists
                        WHERE user_id = %s;
                    """, (user["id"],))

                    total = cursor.fetchone()["total"]

                    if total >= FREE_WATCHLIST_LIMIT:
                        raise HTTPException(
                            status_code=403,
                            detail=(
                                "Free plan limit reached. "
                                "Upgrade to Pro to save "
                                "unlimited products."
                            )
                        )

                # Save the product
                cursor.execute("""
                    INSERT INTO public.watchlists (
                        user_id,
                        product_id
                    )
                    VALUES (%s, %s)
                    ON CONFLICT (user_id, product_id)
                    DO NOTHING;
                """, (user["id"], product_id))

        return {
            "message": "Product saved successfully",
            "product_id": product_id,
            "saved": True
        }

    except HTTPException:
        raise

    except ForeignKeyViolation:
        raise HTTPException(
            status_code=404,
            detail="Product or account not found"
        )

    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Failed to save product"
        )


# Remove a saved product
@router.delete("/{product_id}", status_code=204)
def remove_product(
    product_id: int = Path(
        gt=0,
        le=9223372036854775807
    ),
    user: dict = Depends(get_current_user)
):
    try:
        with get_db_connection() as conn:
            with conn.cursor() as cursor:
                cursor.execute("""
                    DELETE FROM public.watchlists
                    WHERE user_id = %s
                    AND product_id = %s;
                """, (user["id"], product_id))

        return Response(status_code=204)

    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Failed to remove product"
        )
