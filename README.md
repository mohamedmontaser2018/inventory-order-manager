# Inventory & Order Manager

A small, complete inventory and order management system built as two coordinated apps sharing one backend:

- **`backend/`** — REST API (Node.js + Express + SQLite) with JWT authentication, role-based access control, and **stock-safe order processing** (atomic transactions — an order is only committed if every line item can be fulfilled; nothing partially deducts).
- **`flutter_app/`** — Cross-platform Flutter client (Android/iOS/Web/Desktop) for browsing products, placing orders, and viewing order history.

Built to demonstrate a realistic full-stack + mobile slice: authentication, relational data modeling, transactional business logic, automated tests on both sides, and a mobile client consuming the same API a web dashboard would use.

## Why this project

Inventory tracking with concurrent order placement is a classic place where naive code causes real bugs — overselling stock, partial writes, or race conditions. This project's core design decision is the `Order.create()` transaction in `backend/src/models/Order.js`: every line item is validated against current stock *before* any write happens, and the whole order is wrapped in a single SQLite transaction, so a failure on item 2 of 3 leaves item 1's stock untouched. That behavior is directly covered by tests, not just implied.

## Architecture

```
flutter_app  ──HTTP/JSON──▶  backend (Express)  ──▶  SQLite (better-sqlite3)
 (Provider state mgmt)         (JWT auth, RBAC)         (WAL mode, FK constraints)
```

## Backend — setup

```bash
cd backend
npm install
npm run dev        # starts on http://localhost:4000
npm test           # 10 tests: auth, RBAC, and the stock-safe order transaction
```

### API summary

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | — | Create an account (`staff` or `admin`) |
| POST | `/api/auth/login` | — | Get a JWT |
| GET | `/api/products` | any | List all products |
| GET | `/api/products/low-stock` | any | Products at or below reorder level |
| POST | `/api/products` | admin | Create a product |
| PUT | `/api/products/:id` | admin | Update a product |
| DELETE | `/api/products/:id` | admin | Remove a product |
| POST | `/api/orders` | any | Place an order (stock-checked, atomic) |
| GET | `/api/orders` | any | List your own orders (admins see all) |
| GET | `/api/orders/:id` | owner/admin | Order detail with line items |

## Flutter app — setup

```bash
cd flutter_app
flutter pub get
flutter analyze
flutter test
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:4000/api   # Android emulator
```

`10.0.2.2` is the Android emulator's alias for the host machine. For a physical device, iOS simulator, or web, override `API_BASE_URL` with your machine's LAN IP or `http://localhost:4000/api`.

### Features

- Email/password auth with JWT persisted via `shared_preferences`
- Product catalog with live stock levels (low-stock items highlighted)
- Order placement with quantity selection, capped at available stock
- Order history with expandable line-item detail
- Clean separation: `services/` (API client), `providers/` (state), `models/` (typed DTOs), `screens/` (UI)

## Tech stack

**Backend:** Node.js, Express, better-sqlite3, JWT (jsonwebtoken), bcryptjs, Jest, Supertest
**Mobile:** Flutter, Provider, http, shared_preferences

## Project status

This is a portfolio/demo project intended to show a working, tested, end-to-end slice rather than a production deployment — there's no HTTPS/CI setup included, and the JWT secret should be replaced via environment variable in any real deployment.
