# Aurum Jewellery Store

A full-stack jewellery commerce application for gold, silver, and diamond products.

## Live links

- **Frontend:** https://aurum-jewellery-store.vercel.app/
- **Backend:** https://aurum-jewellery-store-n16y.onrender.com/
- **Health:** `GET https://aurum-jewellery-store-n16y.onrender.com/api/health`
- **Repository:** https://github.com/Chetan-Amaravati/aurum-jewellery-store

Live availability depends on Vercel/Render configuration and Render's free-tier cold starts.

## Stack

- Java 21 and Spring Boot 4.2
- Spring Web MVC, Spring Data JPA, Spring Security, Bean Validation
- MySQL 8 / H2 for tests
- JWT authentication with refresh sessions
- Razorpay Java SDK
- React 19, Vite, React Router 7, Axios, Tailwind CSS 4
- GitHub Actions CI and CodeQL

## Main features

### Storefront
- Product catalog, categories, search, filters and product details
- Guest cart and wishlist stored locally, with login merge support
- Saved addresses and address selection during checkout
- Account profile and password change
- Forgot/reset-password flows
- Product reviews submitted for approval
- Lazy-loaded routes, error boundary, custom 404 and policy pages
- Policy, robots and sitemap pages

### Administration
- Product and category management
- Order management and status updates
- Customer and report views
- Paginated admin order endpoint
- Accessible confirmations and toast notifications

### Backend and security
- Controller -> service -> repository layering
- JWT access tokens and hashed, rotating refresh tokens
- HttpOnly refresh cookie support
- BCrypt password hashing
- Role and route authorization
- Login/register throttling
- Request IDs and structured production logging
- Actuator health/info exposure
- Profile-specific configuration and environment-variable fail-fast production settings
- Flyway migration groundwork and database index migrations
- Content/signature and dimension checks for uploaded images

## Repository layout

- `backend/` - Spring Boot API, Dockerfile and uploads
- `frontend/` - React/Vite storefront and admin application
- `database/schema.sql` - MySQL schema reference
- `docs/` - architecture, API, setup and interview documentation
- `.github/workflows/` - CI and CodeQL

## Local setup

### Prerequisites

- Java 21
- Node.js and npm
- MySQL 8, or use the H2 test profile
- Optional Razorpay Test credentials

### Backend

From the repository root:

```powershell
cd backend
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21.0.11"
$env:SPRING_PROFILES_ACTIVE = "dev"
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "<local_mysql_password>"
$env:JWT_SECRET = "<at_least_32_characters>"
.\mvnw.cmd spring-boot:run
```

Backend default: `http://localhost:8080`

Backend environment examples are in [backend/.env.example](backend/.env.example).

### Frontend

```powershell
cd frontend
npm ci
npm run dev
```

Frontend default: `http://localhost:5173`

Set `VITE_API_URL` to the backend API URL for local development. Copy [frontend/.env.example](frontend/.env.example) when needed.

### Tests

Backend:

```powershell
cd backend
.\mvnw.cmd test
```

Frontend:

```powershell
cd frontend
npm run lint
npm run build
```

GitHub Actions CI runs backend verification and frontend lint/build.

## Profiles

- `dev`: local development; demo seeding is opt-in.
- `test`: H2 and test configuration for automated tests.
- `prod`: production placeholders require external configuration and JPA validation.

Production requires database credentials, JWT/CORS configuration, and any integrations enabled for the deployment.

## Demo seeding

Demo seeding is disabled by default outside opt-in development configuration. Fixed production demo credentials must not be used.

For development-only seeding, set `SEED_DEMO_DATA=true` and environment-provided seed admin/customer credentials. Never enable fixed demo accounts in production.

For a production database with no admin, configure:

- `ADMIN_BOOTSTRAP_EMAIL`
- `ADMIN_BOOTSTRAP_PASSWORD`

## Important configuration

Common backend variables include:

- `DB_URL`
- `DB_USERNAME`
- `DB_PASSWORD`
- `JWT_SECRET`
- `JWT_ACCESS_EXPIRATION_MS`
- `APP_CORS_ORIGINS`
- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`
- `SEED_DEMO_DATA`
- `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM`

Frontend optional variables include:

- `VITE_API_URL`
- `VITE_SENTRY_DSN`

Never commit real secrets. Use platform secret/environment settings.

## Deployment

### Vercel frontend

Configure the Vercel project root as `frontend`, framework as Vite, and build command `npm run build`. Configure the production API URL or `/api` rewrite as appropriate for the deployed backend.

### Render backend

Use `backend/Dockerfile`, set the Spring production profile and required environment variables, and provide a reachable managed MySQL database. Verify:

- `GET /api/health`
- database connectivity
- CORS against the frontend origin
- migration behavior

Render's free-tier service may sleep and take longer to answer the first request after inactivity.

## Current scope and limitations

This repository includes substantial upgrade work, but not every requested production feature is complete. Review the branch and CI before relying on it for production.

Razorpay checkout/webhook/refund work is not considered complete or production-ready. External SMTP/Sentry credentials are deployment-specific and may be required for those integrations.

Database migrations, security, payment, email, storage and deployment behavior should be verified against the target environment before go-live.

## Documentation

- [START-HERE.md](START-HERE.md)
- [docs/02-architecture-and-db.md](docs/02-architecture-and-db.md)
- [docs/03-api-list.md](docs/03-api-list.md)
- [docs/04-setup-and-deployment.md](docs/04-setup-and-deployment.md)
- [docs/06-interview-notes.md](docs/06-interview-notes.md)
