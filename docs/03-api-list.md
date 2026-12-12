# API Reference

## Public
- `GET /api/health` — Returns `{ "status": "UP" }`
- `POST /api/auth/register` — Register customer (`name`, `email`, `password`, `phone`) → `{ token, user }`
- `POST /api/auth/login` — Authenticate (`email`, `password`) → `{ token, user }`
- `GET /api/categories` — List all jewellery categories
- `GET /api/categories/{slug}` — Get category by slug (`gold`, `silver`, `diamond`)
- `GET /api/products` — Paginated active products (`category`, `search`, `minPrice`, `maxPrice`, `sort`: `newest|price_asc|price_desc`, `page`, `size`)
- `GET /api/products/{id}` — Single active product details with image gallery URLs

## Authenticated Customer (`Authorization: Bearer <token>`)
- `GET /api/auth/me` — Current user profile
- `GET /api/cart` — Current user's cart items, `totalItems`, `totalAmount`
- `POST /api/cart` — Add item (`productId`, `quantity`), merges quantity if already in cart
- `PUT /api/cart/{itemId}` — Update line quantity (`quantity`)
- `DELETE /api/cart/{itemId}` — Remove single cart line
- `DELETE /api/cart` — Clear entire cart
- `GET /api/wishlist` — Saved wishlist products
- `POST /api/wishlist/{productId}` — Add product to wishlist
- `DELETE /api/wishlist/{productId}` — Remove product from wishlist
- `POST /api/orders/checkout` — Create `PLACED`/`PENDING` order from cart + Razorpay order (`shipName`, `shipPhone`, `shipAddress`, `shipCity`, `shipPincode`)
- `POST /api/orders/verify-payment` — Verify Razorpay signature (`orderId`, `razorpayOrderId`, `razorpayPaymentId`, `razorpaySignature`), mark `PAID` & `CONFIRMED`, deduct stock, clear cart
- `POST /api/orders/{id}/payment-failed` — Mark `PENDING` order payment as `FAILED`
- `GET /api/orders` — Current customer's orders
- `GET /api/orders/{id}` — Single order detail (owner only)

## Admin (`ROLE_ADMIN` required)
- `GET /api/admin/products` — List products (`category`, `search`, `sort`, `page`, `size`, `includeInactive`)
- `POST /api/admin/products` — Create product (`multipart/form-data`, up to 5 `images` files: jpg/png/webp, max 5MB each)
- `PUT /api/admin/products/{id}` — Update product (`multipart/form-data`, optional new `images`)
- `DELETE /api/admin/products/{id}` — Soft delete (`active = false`)
- `POST /api/admin/categories` — Create category
- `PUT /api/admin/categories/{id}` — Update category
- `DELETE /api/admin/categories/{id}` — Delete category (returns `409 Conflict` if products exist)
- `GET /api/admin/orders` — List all orders (optional `?status=`)
- `GET /api/admin/orders/{id}` — Inspect any order
- `PUT /api/admin/orders/{id}/status` — Transition order status (`CONFIRMED -> SHIPPED -> DELIVERED`, or `CANCELLED` before shipping)
- `GET /api/admin/customers` — Customer list with `orderCount` and `totalSpent`
- `GET /api/admin/reports/summary` — Revenue, order counts, low-stock count, category sales breakdown, and recent orders
