# Architecture

React (`http://localhost:5173`) → REST/JSON (Axios + Bearer JWT) → Spring Boot (`http://localhost:8080`) → Spring Data JPA → MySQL 8 (`localhost:3306/aurum_jewellery`).

Razorpay Java SDK (`com.razorpay:razorpay-java`) creates payment orders on the server and verifies payment signatures (`Utils.verifyPaymentSignature`) before marking any order `PAID`.

## Layered Backend Flow
`Controller` → `Service` → `Repository` → `MySQL`
- Entities are never returned directly; controllers return Java `record` DTOs.
- Global exception handling (`GlobalExceptionHandler`) returns structured JSON (`timestamp`, `status`, `message`, `errors`).

## ER Diagram

```mermaid
erDiagram
    users ||--o{ cart_items : has
    users ||--o{ wishlist_items : saves
    users ||--o{ orders : places
    categories ||--o{ products : contains
    products ||--o{ product_images : has
    products ||--o{ cart_items : referenced_in
    products ||--o{ wishlist_items : referenced_in
    products ||--o{ order_items : referenced_in
    orders ||--o{ order_items : contains

    users {
        bigint id PK
        varchar name
        varchar email UK
        varchar password_hash
        varchar phone
        varchar role
        timestamp created_at
    }
    categories {
        bigint id PK
        varchar name
        varchar slug UK
        varchar description
        varchar image_url
    }
    products {
        bigint id PK
        bigint category_id FK
        varchar name
        varchar description
        decimal price
        int stock
        decimal weight_grams
        varchar purity
        boolean active
        timestamp created_at
    }
    product_images {
        bigint id PK
        bigint product_id FK
        varchar image_url
        int sort_order
    }
    cart_items {
        bigint id PK
        bigint user_id FK
        bigint product_id FK
        int quantity
    }
    wishlist_items {
        bigint id PK
        bigint user_id FK
        bigint product_id FK
    }
    orders {
        bigint id PK
        bigint user_id FK
        decimal total_amount
        varchar status
        varchar payment_status
        varchar razorpay_order_id
        varchar razorpay_payment_id
        varchar ship_name
        varchar ship_phone
        varchar ship_address
        varchar ship_city
        varchar ship_pincode
        timestamp created_at
    }
    order_items {
        bigint id PK
        bigint order_id FK
        bigint product_id FK
        varchar product_name
        decimal unit_price
        int quantity
    }
```

Why `order_items` copies `product_name` and `unit_price`: historical orders must preserve the exact item name and price paid at checkout even if the admin later edits or archives the product.
