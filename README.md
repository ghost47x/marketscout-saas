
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

## Screenshots & Deployment

### MarketScout Dashboard
![Dashboard](screenshots/dashboard-preview.png)

### FastAPI Backend Running Locally
![Backend Server](screenshots/backend-running.png)

### REST API Documentation
![Swagger API](screenshots/fastapi-docs.png)

### Successful Vercel Deployment
![Vercel Deployment](screenshots/vercel-deployed.png)

