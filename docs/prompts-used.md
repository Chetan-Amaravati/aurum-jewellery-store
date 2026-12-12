# Prompts (run in order, Planning mode)
Prompt 0 is `AGENTS.md` in the root folder. Antigravity reads it itself.
Create empty `backend/` and `frontend/` folders if your unzip tool skipped them.

## P1: Skeleton
```
Create the project skeleton.
backend/: Spring Boot (Java 21, Maven), group com.aurum, package com.aurum.store. Dependencies: Web, JPA, Security, Validation, MySQL driver, Lombok. Packages: config, controller, service, repository, entity, dto, security, exception. MySQL database aurum_jewellery (create if not exists), DB_USERNAME and DB_PASSWORD from environment, ddl-auto=update, port 8080, upload folder uploads/, multipart file limit 5MB, request limit 30MB. Add GET /api/health returning {status: UP} and a temporary security config that permits it.
frontend/: Vite + React + Tailwind + react-router-dom + axios. src/ folders: api, components, context, pages/customer, pages/admin, utils. Axios baseURL from VITE_API_URL (default http://localhost:8080/api).
Add .env.example files. No features yet. Give exact run commands for my operating system.
```
Learn: pom.xml, application.properties, why two ports. Check: /api/health shows UP; port 5173 opens.

## P2: Database
```
Read @docs/02-architecture-and-db.md. Create entities, enums (Role, OrderStatus, PaymentStatus) and repositories for every table, with relationships and unique constraints. Add a BCrypt PasswordEncoder bean. Add a DataInitializer that seeds only when empty: 3 categories (slugs gold, silver, diamond), admin@aurum.com / Admin@123, customer@aurum.com / Customer@123, and 8 products per category with realistic INR prices, weight, purity, stock and 3 images each (local placeholder files). Generate database/schema.sql.
```
Learn: entity vs table, @ManyToOne, foreign key. Check: `SELECT COUNT(*) FROM products;` gives 24.

## P3: Login and security
```
Build POST /api/auth/register, POST /api/auth/login (returns JWT and user), GET /api/auth/me. BCrypt, JWT secret from environment, 24h expiry, JWT filter, stateless. Public: /api/auth/register, /api/auth/login, GET /api/products/**, GET /api/categories/**, /uploads/**, /api/health. /api/admin/** needs ADMIN. Everything else needs login. CORS allows http://localhost:5173. Global exception handler for 400, 401, 403, 404, 500. Give me Postman examples.
```
Learn: authentication vs authorization, hashing. Check: customer token gets 403 on an /api/admin URL.

## P4: Products and categories
```
Build the product and category APIs in @docs/03-api-list.md. Product list supports category, search, minPrice, maxPrice, sort (price_asc, price_desc, newest), page, size; active only. Admin create and update accept up to 5 images (jpg, png, webp, 5MB each) saved with unique names. Delete is soft (active=false).
```
Learn: pagination, multipart, soft delete. Check: `/api/products?category=gold&sort=price_asc`.

## P5: Cart and wishlist
```
Build the cart and wishlist APIs in @docs/03-api-list.md. Take the user from the token, never from the request body. Check stock and ownership. Adding an existing item increases quantity.
```
Check: a second user cannot see or change your cart.

## P6: Orders, payment, admin
```
Build the order and admin APIs in @docs/03-api-list.md with the Razorpay Java SDK, test keys from environment. Checkout: calculate the amount on the server in paise, save order (PLACED, PENDING) with item name and price snapshots, create the Razorpay order. Verify: confirm the order belongs to the user and that the Razorpay order id matches the stored one, verify the signature, ignore repeat calls on a PAID order. On success, in one transaction: PAID, CONFIRMED, reduce stock (never below 0), clear cart. Admin status changes: CONFIRMED -> SHIPPED -> DELIVERED, or CANCELLED before shipping.
```
Learn: why server-side verification. Check: a bad signature never marks an order PAID.

## P7: Frontend base and login
```
Build layout (navbar with 3 categories, search, wishlist, cart count, account; footer), routes, AuthContext, CartContext, Axios interceptor that adds the token and handles 401, protected and admin routes, Register and Login pages with validation and error messages. Mobile menu included.
```
Learn: component, props, state, useEffect, Context. Check: login survives a page refresh.

## P8: Homepage
```
Build the homepage: banner slider using images in frontend/public/banners, three large category tiles (Gold, Silver, Diamond), newest products. Premium look per AGENTS.md. Loading and error states.
```
Check: each tile opens its category.

## P9: Listing and product page
```
Build /products with category, search, price filters and sorting kept in the URL, pagination, empty state. Build /products/:id with image gallery and thumbnails, price, purity, weight, stock, description, Add to cart and Wishlist buttons.
```
Check: refresh keeps filters; out of stock disables Add to cart.

## P10: Cart to order history
```
Build Wishlist, Cart (change quantity, remove, total), Checkout (validated shipping form), Razorpay Checkout popup, call verify-payment, Order confirmation, and Order history with status. Handle popup closed and payment failed.
```
Check: UPI success@razorpay, or Visa 4100 2800 0000 1007, any future expiry and CVV.

## P11: Admin dashboard
```
Build /admin (ADMIN only): summary cards and a sales table, product add/edit/delete with image upload and preview, category management, orders list with status filter and update, customer list.
```
Check: a product added by admin appears in the shop.

## P12: Test and polish
```
Open the app in the browser and test every item in @docs/01-requirements-checklist.md at 375px, 768px and desktop widths. Report each as pass or fail with screenshots. Fix failures one at a time. Do not add features.
```
Check: repeat the main journey yourself on a phone-sized screen.

## P13: Documentation
```
Update README.md and docs/ to match the actual code: setup, environment variables, API list, ER diagram (Mermaid), deployment steps, test logins, screenshots, known limitations. Do not claim anything that is not working.
```

## Learning prompts (use often)
- "Quiz me with 5 interview questions on this feature, one at a time."
- "Trace what happens when I click Add to Cart, file by file."
- "Ask me to change one small thing myself, and only give hints."
