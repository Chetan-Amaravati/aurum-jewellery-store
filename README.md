# Aurum Jewellery Store

Full-stack e-commerce web application for **Gold Ornaments**, **Silver Ornaments**, and **Diamond Jewellery**.

**Tech Stack:** Java 21, Spring Boot 4.2, Spring Data JPA, Spring Security + JWT, MySQL 8, Razorpay Java SDK (Test Mode), React 19, Vite, React Router, Axios, Tailwind CSS v4.

## Project Structure
- `backend/` — Spring Boot REST API (`com.aurum.store`), entities, services, JWT security, Razorpay integration, and local `uploads/` storage.
- `frontend/` — React + Vite + Tailwind CSS v4 customer storefront and Admin dashboard.
- `database/schema.sql` — MySQL 8 DDL matching the JPA entities.
- `docs/` — Architecture & ER diagram, API list, setup & deployment guide, test credentials, and interview notes.

## Quick Start

### 1. Backend (`http://localhost:8080`)
Set environment variables in PowerShell (do not commit secrets):
```powershell
cd backend
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21.0.11"
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "<your_mysql_password>"
$env:JWT_SECRET = "<at_least_32_char_random_secret>"
$env:RAZORPAY_KEY_ID = "rzp_test_..."
$env:RAZORPAY_KEY_SECRET = "<your_razorpay_test_secret>"
.\mvnw.cmd spring-boot:run
```
On first startup on an empty database, `DataInitializer` seeds:
- 3 categories: `gold`, `silver`, `diamond`
- 24 products (8 per category) with 3 placeholder SVG images each under `uploads/seed/`
- Demo accounts (see `docs/05-test-credentials.md`)

### 2. Frontend (`http://localhost:5173`)
```powershell
cd frontend
npm install
npm run dev
```

## Implemented & Verified Status
- **Backend compilation & unit tests:** `mvnw.cmd compile` and `OrderServiceTest` + `CartServiceTest` (5 Mockito unit tests) pass.
- **Frontend lint & production build:** `npm run lint` (0 errors) and `npm run build` pass.
- **Implemented features:**
  - JWT register/login/me + role-based security (`/api/admin/**` requires `ADMIN`).
  - Public category & product catalog with search, price range, sorting, and pagination.
  - Customer cart & wishlist scoped strictly to the authenticated JWT user.
  - Server-side checkout calculation (paise), item price/name snapshots, Razorpay order creation, HMAC signature verification, stock deduction, and cart clearing.
  - Admin dashboard: KPI summary & category sales report, product CRUD with multi-image upload (up to 5 images, 5MB limit), category management, order status transitions (`CONFIRMED -> SHIPPED -> DELIVERED`, or `CANCELLED` before shipping), and customer list.
- **Requires local credentials at runtime:** Live MySQL 8 connection (`DB_PASSWORD`) and Razorpay Test Mode keys (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`) must be set in your environment to run full end-to-end checkout in the browser.
