
import os
from pathlib import Path

import stripe
from dotenv import load_dotenv

load_dotenv(Path(__file__).parent / ".env", override=True)

secret_key = os.getenv("STRIPE_SECRET_KEY", "")

if not secret_key.startswith(
    ("sk_test_", "rk_test_", "rkcs_test_")
):
    raise RuntimeError("A Stripe test key is required.")

client = stripe.StripeClient(secret_key)

# Check if our monthly subscription already exists
existing = client.v1.prices.list({
    "lookup_keys": ["marketscout_pro_monthly"],
    "active": True,
    "limit": 1
})

if existing.data:
    price = existing.data[0]
    print("Existing subscription price found.")
else:
    price = client.v1.prices.create({
        "currency": "usd",
        "unit_amount": 999,
        "recurring": {
            "interval": "month"
        },
        "product_data": {
            "name": "MarketScout Pro"
        },
        "lookup_key": "marketscout_pro_monthly"
    })

if (
    price.livemode
    or price.currency != "usd"
    or price.unit_amount != 999
    or not price.recurring
    or price.recurring.interval != "month"
    or price.recurring.interval_count != 1
):
    raise RuntimeError("Unexpected subscription price.")

print("------------------------------")
print("Stripe setup successful!")
print("Product ID:", price.product)
print("Price ID:", price.id)
print("Price: $9.99 USD/month")
print("Live mode:", price.livemode)
print("------------------------------")
