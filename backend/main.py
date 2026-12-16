
import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware

from billing import router as billing_router
from watchlist import router as watchlist_router
from database import get_db_connection
from auth import get_current_user

load_dotenv(Path(__file__).parent / ".env")

app = FastAPI(
    title="MarketScout API",
    description="E-commerce product research and analytics API",
    version="0.3.0"
)

app.include_router(watchlist_router)
app.include_router(billing_router)


# CORS configuration
# FRONTEND_URL may hold one URL or a comma-separated list.
FRONTEND_URLS = [
    url.strip().rstrip("/")
    for url in os.getenv(
        "FRONTEND_URL",
        "https://marketscout-saas.vercel.app"
    ).split(",")
    if url.strip()
]

ALLOWED_ORIGINS = list(dict.fromkeys([
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "https://marketscout-saas.vercel.app",
    *FRONTEND_URLS,
]))

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    # Vercel preview deployments of this project
    allow_origin_regex=r"https://marketscout-saas(-[a-z0-9-]+)?\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {
        "message": "Welcome to MarketScout API",
        "version": "0.3.0",
        "status": "online"
    }


@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "MarketScout Backend"
    }


@app.get("/api/database/health")
def database_health():
    try:
        with get_db_connection() as conn:
            with conn.cursor() as cursor:
                cursor.execute("SELECT 1")
                cursor.fetchone()

        return {
            "status": "healthy",
            "database": "PostgreSQL",
            "connection": "successful"
        }

    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Database connection failed"
        )


# Authenticated user endpoint
@app.get("/api/me")
def get_me(user: dict = Depends(get_current_user)):
    return {
        "id": user.get("id"),
        "email": user.get("email"),
        "full_name": user.get(
            "user_metadata", {}
        ).get("full_name", "User")
    }


# Protected product endpoint
@app.get("/api/products")
def get_products(user: dict = Depends(get_current_user)):
    try:
        with get_db_connection() as conn:
            with conn.cursor() as cursor:
                cursor.execute("""
                    SELECT
                        id,
                        name,
                        category,
                        price::double precision AS price,
                        rating::double precision AS rating,
                        reviews
                    FROM public.products
                    ORDER BY id;
                """)

                products = cursor.fetchall()

        return products

    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Failed to retrieve products"
        )
