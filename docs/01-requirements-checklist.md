# Assignment checklist

## Customer
- [x] Homepage with premium banners (Gold, Silver, Diamond slider)
- [x] Three categories: Gold, Silver, Diamond
- [x] Listing with image, price, description
- [x] Detail page with multiple images (3 gallery views per product)
- [x] Search, filters, sorting (URL-synced via `useSearchParams`)
- [x] Cart and wishlist (JWT-scoped)
- [x] Register and login (JWT + BCrypt)
- [x] Checkout and order placement (server-side total calculation & item snapshots)
- [ ] Test payment (Razorpay Java SDK + Checkout popup implemented and unit-tested; requires valid `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` in runtime env for live popup test)
- [x] Order confirmation and history
- [x] Mobile responsive (Tailwind mobile-first layout + collapsible mobile navbar; test live on phone screen)

## Admin
- [x] Secure login (`ROLE_ADMIN` enforced on `/api/admin/**` and `AdminRoute`)
- [x] Add, edit, delete (soft archive) products
- [x] Manage categories (delete blocked with `409 Conflict` when category has products)
- [x] Upload images (multipart up to 5 images, 5MB limit)
- [x] Update price and description
- [x] Manage orders and status (`CONFIRMED -> SHIPPED -> DELIVERED`, or `CANCELLED` before shipping)
- [x] Customer details and sales reports (KPI summary + category revenue breakdown)

## Delivery
- [x] Validation and error messages (`Bean Validation` + `GlobalExceptionHandler` JSON responses)
- [x] Source code (GitHub), no secrets committed (`https://github.com/Chetan-Amaravati/aurum-jewellery-store`)
- [x] Test logins (`docs/05-test-credentials.md`)
- [x] Setup and deployment document (`docs/04-setup-and-deployment.md`, deployed on Vercel + Render + Aiven MySQL)
