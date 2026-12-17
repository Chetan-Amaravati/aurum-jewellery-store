# Setup and Deployment

## Prerequisites
- JDK 21 (`java -version`)
- Node.js 20+ / 24 LTS (`node -v`)
- MySQL 8 (`mysql --version`)
- Razorpay account in **Test Mode** (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`)

## Environment Variables
Backend (`backend/.env.example`):
- `DB_USERNAME` (default `root`)
- `DB_PASSWORD` (required for your local MySQL root user)
- `JWT_SECRET` (32+ random characters; required; application startup fails if missing or too short)
- `SEED_DEMO_DATA` (set `true` only for local/demo seeding; defaults to `false`)
- `APP_CORS_ORIGINS` (default `http://localhost:5173`)
- `RAZORPAY_KEY_ID` (from Razorpay Dashboard → Account & Settings → API Keys in Test Mode)
- `RAZORPAY_KEY_SECRET` (matching Razorpay Test Mode secret)

Frontend (`frontend/.env.example`):
- `VITE_API_URL` (default `http://localhost:8080/api`)

## Local Run (Windows PowerShell)
1. Start MySQL 8 service on port `3306`.
2. Start backend:
```powershell
cd backend
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21.0.11"
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "YOUR_MYSQL_PASSWORD"
$env:SEED_DEMO_DATA = "true"
$env:RAZORPAY_KEY_ID = "rzp_test_..."
$env:RAZORPAY_KEY_SECRET = "YOUR_RAZORPAY_SECRET"
.\mvnw.cmd spring-boot:run
```
3. Start frontend in a second terminal:
```powershell
cd frontend
npm install
npm run dev
```
4. Open `http://localhost:5173`.

## Deployment Steps (GitHub → Cloud)
1. **Push to GitHub first:** Initialize Git in the project root (`aurum-jewellery-store/`) and push to a GitHub repository (`main` branch).
2. **Managed MySQL 8 Database (e.g. Aiven Free MySQL or Railway MySQL):**
   - Create a MySQL 8 database and copy the JDBC URL (`DB_URL`), username (`DB_USERNAME`), and password (`DB_PASSWORD`).
3. **Backend on Render / Railway (Docker using `backend/Dockerfile`):**
   - Connect your GitHub repo and set **Root Directory** to `backend` (Runtime: Docker).
   - Add Environment Variables: `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET` (32+ chars), `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `APP_CORS_ORIGINS` (set to your Vercel URL once deployed).
   - Do not set `SEED_DEMO_DATA=true` in production. It is disabled by default.
   - Deploy and verify `https://<your-backend>/api/health` returns `{"status":"UP"}`.
4. **Frontend on Vercel:**
   - Connect the same GitHub repo and set **Root Directory** to `frontend` (Framework: Vite).
   - `frontend/vercel.json` handles SPA rewrites so refreshing `/products` or `/admin` works.
   - Add Environment Variable `VITE_API_URL=https://<your-backend>/api` and deploy.
   - Copy your live Vercel URL (`https://<your-app>.vercel.app`) back into the backend's `APP_CORS_ORIGINS` env var and redeploy backend.
5. **Uploads caveat:** Seeded product images (`backend/uploads/seed/`) are committed so all 24 starter products load in production; newly uploaded admin images on free ephemeral containers reset on restart unless wired to cloud storage (S3/Cloudinary).
