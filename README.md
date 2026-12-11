
# 🔍 MarketScout

### Discover. Analyze. Grow.

MarketScout is a full-stack SaaS platform designed for
e-commerce product research, market analysis, and
profitability estimation.

## 🌐 Live Demo

- [Visit MarketScout](https://marketscout-saas.vercel.app/)
- [API Documentation](https://marketscout-saas.onrender.com/docs)

## Features

- User registration and authentication
- Interactive analytics dashboard
- Product search, filtering, and sorting
- Personal product watchlist
- Profit and ROI calculator
- Competitor analysis
- Free and Pro membership tiers
- Server-side watchlist restrictions
- Stripe subscription integration
- Verified Stripe webhooks
- Subscription cancellation and renewal
- Responsive interface and CSS animations

##  Technology Stack

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS
- Recharts
- Lucide React

### Backend
- Python
- FastAPI
- PostgreSQL
- Psycopg

### Authentication and Payments
- Supabase Authentication
- Stripe API (Sandbox)

### Deployment
- Vercel
- Render
- Supabase
- GitHub

## System Architecture

Frontend (Next.js / Vercel)
        |
        v
Backend (FastAPI / Render)
        |
        +-- Supabase PostgreSQL
        +-- Supabase Authentication
        +-- Stripe Sandbox (local testing)

##  Membership Plans

| Feature | Free | Pro |
|---|---|---|
| Product Explorer | Yes | Yes |
| Market Analytics | Yes | Yes |
| Profit Calculator | Yes | Yes |
| Watchlist | 5 products | Unlimited |
| Competitor Analysis | No | Yes |
| Monthly Price | $0 | $9.99 |

## security

- Authenticated API endpoints
- Server-side subscription verification
- Database access restrictions
- Stripe webhook signature verification
- Environment-based credential management
- Duplicate checkout protection

## project status

Version 1.0 — Portfolio MVP

The application uses demonstration product data.
Stripe subscription functionality has been tested locally
in sandbox mode. Online payments are not currently enabled.

This project is intended for educational and portfolio
purposes rather than commercial production use.

## Developer

Jonathan Molina

Computer Science and Information Engineering Student

- [GitHub](https://github.com/ghost47x)
- [LinkedIn](https://www.linkedin.com/in/jonathan-molina-678635225/)

##  future improvs.

- Live e-commerce data integration
- Advanced market analytics
- CSV report exports
- AI-powered product recommendations
- Production payment integration


## Screenshots and Deployment

### 1. MarketScout Dashboard

Interactive product research dashboard featuring market
analytics, product exploration and profitability tools.

<p align="center">
  <img width="850" alt="MarketScout Dashboard"
  src="https://github.com/user-attachments/assets/e73b2cf3-f887-4478-b517-fb3514cd9a36" />
</p>

---

### 2. FastAPI Backend

FastAPI backend running successfully in the local
development environment.

<p align="center">
  <img width="750" alt="FastAPI Backend Running"
  src="https://github.com/user-attachments/assets/682decae-c236-4062-b42f-dcf8cffdd1c1" />
</p>

---

### 3. REST API Documentation

Interactive Swagger documentation for testing and
exploring the backend API endpoints.

<p align="center">
  <img width="900" alt="FastAPI Swagger Documentation"
  src="https://github.com/user-attachments/assets/7fb5f948-4c88-4e0a-9302-3664e70d2de0" />
</p>

[Explore the Live API](https://marketscout-saas.onrender.com/docs)

---

### 4. Production Deployment

Successful frontend deployment to Vercel, connected
to a FastAPI backend hosted on Render and a
Supabase PostgreSQL database.

<p align="center">
  <img width="550" alt="Successful Vercel Deployment"
  src="https://github.com/user-attachments/assets/f775f251-d75f-4e18-90c9-e4d5b7791eb2" />
</p>

[Visit MarketScout](https://marketscout-saas.vercel.app/)

---

