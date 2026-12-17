# Aurum Jewellery Store

Full-stack e-commerce web application for **Gold Ornaments**, **Silver Ornaments**, and **Diamond Jewellery**.

**Tech Stack:** Java 21, Spring Boot 4.2, Spring Data JPA, Spring Security + JWT, MySQL 8, Razorpay Java SDK (Test Mode), React 19, Vite, React Router, Axios, Tailwind CSS v4.

## Live Links
- **Storefront (Vercel):** https://aurum-jewellery-store.vercel.app/
- **Backend API (Render):** https://aurum-jewellery-store-n16y.onrender.com/ (`GET /api/health` → `{"status":"UP"}`)
- **Database:** Aiven Cloud MySQL 8
- **GitHub Repository:** https://github.com/Chetan-Amaravati/aurum-jewellery-store

*(Note: On Render's free tier, the backend sleeps after 15 minutes of inactivity; the first request after idle takes ~30–50 seconds to wake up.)*

## Project Structure
- `backend/` — Spring Boot REST API (`com.aurum.store`), entities, services, JWT security, Razorpay integration, `Dockerfile`, and `uploads/seed/` images.
- `frontend/` — React + Vite + Tailwind CSS v4 customer storefront, Admin dashboard, luxury banners (`public/banners/`), and `vercel.json`.
- `database/schema.sql` — MySQL 8 DDL matching the JPA entities.
- `docs/` — Architecture & Mermaid ER diagram, API list, setup & deployment guide, test credentials, and interview notes.

## Quick Start (Local)

### 1. Backend (`http://localhost:8080`)
Set environment variables in PowerShell (never commit secrets):
```powershell
cd backend
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21.0.11"
$env:DB_USERNAME = "aurum_user"
$env:DB_PASSWORD = "<your_mysql_password>"
$env:JWT_SECRET = "<at_least_32_char_random_secret>"
$env:SEED_DEMO_DATA = "true"
$env:RAZORPAY_KEY_ID = "rzp_test_..."
$env:RAZORPAY_KEY_SECRET = "<your_razorpay_test_secret>"
$env:SPRING_PROFILES_ACTIVE = "dev"
.\mvnw.cmd spring-boot:run
```
With `SEED_DEMO_DATA=true`, first startup on an empty database allows `DataInitializer` to seed:
- 3 categories: `gold`, `silver`, `diamond`
- 24 products (8 per category) with 3 square `800×800` `.jpg` images each under `backend/uploads/seed/`
- Demo accounts (see `docs/05-test-credentials.md`)

For production deployments, omit `SEED_DEMO_DATA` (it defaults to `false`) and configure a strong `JWT_SECRET`.
If no admin exists, production startup requires `ADMIN_BOOTSTRAP_EMAIL` and
`ADMIN_BOOTSTRAP_PASSWORD`. Use a strong bootstrap password, change it after
the first login if supported by the deployment process, and remove bootstrap
credentials from hosting configuration after the admin is created.

### Spring profiles
- `dev` is the local default and may use local database defaults.
- `test` uses H2 and is used by automated backend tests.
- `prod` requires `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, `APP_CORS_ORIGINS`, `RAZORPAY_KEY_ID`, and `RAZORPAY_KEY_SECRET`.

Production example:
```powershell
$env:SPRING_PROFILES_ACTIVE = "prod"
```

### 2. Frontend (`http://localhost:5173`)
```powershell
cd frontend
npm install
npm run dev
```

## Implemented & Verified Status
- **Backend tests (`.\mvnw.cmd test`):** 6/6 tests passing (`CartServiceTest`, `OrderServiceTest`, and `StoreApplicationTests` against MySQL 8.0.45).
- **Frontend build (`npm run lint` & `npm run build`):** 0 lint errors, production bundle builds cleanly.
- **Live cloud checks:** Vercel frontend (`HTTP 200`), Render backend health (`UP`), 3 categories, 24 seeded products, seeded `.jpg` assets (`HTTP 200`), CORS (`https://aurum-jewellery-store.vercel.app`), and Customer/Admin JWT login verified against the deployed endpoints.
- **Known limitation:** Live Razorpay Checkout popup requires valid `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` (Test Mode) configured in Render/local environment variables.
