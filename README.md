# Kreya — E-commerce Store

Natural wellness e-commerce store (honey, dry fruits, oils, teas, spices).

## Stack

- **Backend:** Spring Boot 3.3 (Java 21), Spring Data JPA, Spring Security + JWT, Razorpay
- **Database:** MySQL 8
- **Frontend:** React 18 + Vite, React Router, Axios

## Project layout

```
kreya/
├── backend/    Spring Boot REST API  → http://localhost:8080
├── frontend/   React SPA             → http://localhost:5173
└── docker-compose.yml   MySQL 8
```

## Quick start

1. **Start MySQL** (or use your own MySQL instance):
   ```bash
   docker compose up -d
   ```

2. **Configure** `backend/src/main/resources/application.properties`:
   - DB credentials (`spring.datasource.*`)
   - `razorpay.key-id` / `razorpay.key-secret` (test keys from Razorpay dashboard)
   - `jwt.secret` — change for production

3. **Run backend:**
   ```bash
   cd backend
   mvn spring-boot:run
   ```
   Tables are auto-created; seed data (admin + demo user + 10 products) is inserted on first run.

4. **Run frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## Demo accounts

| Role     | Email           | Password  |
|----------|-----------------|-----------|
| Admin    | admin@kreya.com | admin123  |
| Customer | demo@kreya.com  | demo123   |

## API overview

| Area        | Endpoints                                                        |
|-------------|------------------------------------------------------------------|
| Auth        | `POST /api/auth/register`, `POST /api/auth/login`                |
| Products    | `GET /api/products` (search/filter/sort/paged), `GET /api/products/{id}`, `GET /api/products/featured`, `GET /api/categories` |
| Reviews     | `GET/POST /api/products/{id}/reviews`, `DELETE /api/reviews/{id}`|
| Cart        | `GET/POST/PUT/DELETE /api/cart...`                               |
| Wishlist    | `GET/POST/DELETE /api/wishlist/{productId}`                      |
| Addresses   | `GET/POST/PUT/DELETE /api/addresses`                             |
| Orders      | `POST /api/orders`, `GET /api/orders`, `GET /api/orders/{id}`    |
| Payments    | `POST /api/payments/verify` (Razorpay signature check)            |
| Contact     | `POST /api/contact`                                              |
| Config      | `GET /api/config` (public Razorpay key id)                       |
| Admin       | `/api/admin/**` — stats, products CRUD, orders, users, enquiries |

## Payment flow

1. `POST /api/orders` with `paymentMethod: "RAZORPAY"` → creates order + Razorpay order
2. Frontend opens Razorpay Checkout with the returned `razorpayOrderId`
3. `POST /api/payments/verify` validates the signature (HMAC-SHA256 with key secret) and marks the order CONFIRMED
4. `paymentMethod: "COD"` skips Razorpay entirely

## Brand theme

- Primary `#174D20`, secondary `#65A30D`, accent `#F2A51A`, cream background
- Fonts: Poppins (headings) + Open Sans (body)
