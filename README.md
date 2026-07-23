# Mini ERP + CRM Operations Portal

A modern ERP/CRM system for a wholesale and distribution business, covering customers, products, inventory, sales challans, and role-based operations for Sales, Warehouse, Accounts, and Admin teams.

The project combines a polished React frontend with a TypeScript/Express backend and Prisma/PostgreSQL data layer, and now includes a futuristic 3D glassmorphism-inspired UI experience with animated login, dashboard, customer, and challan screens.

## Tech Stack

**Backend**

- Node.js + TypeScript
- Express.js
- PostgreSQL (hosted on [Neon](https://neon.tech))
- Prisma ORM (v5.22.0)
- JWT authentication
- bcrypt/Node crypto for password hashing

**Frontend**

- React + TypeScript (Vite)
- React Router
- Axios
- Modern glassmorphism + neon-inspired UI styling

**Deployment**
- Backend: Render
- Frontend: Vercel
- Database: Neon (PostgreSQL)

---

## Core Modules

- Authentication and role-based access for Admin, Sales, Warehouse, and Accounts
- Customer CRM with add/edit/search/detail/follow-up note support
- Product and inventory management with stock movement logging
- Sales challan workflow with draft/confirmed/cancelled status and stock impact rules
- Modern login and dashboard experience with a futuristic UI

## Project Structure

```
mini-erp-crm/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma      # Database schema
│   │   └── seed.ts            # Seeds 4 test users (one per role)
│   ├── src/
│   │   ├── routes/
│   │   │   ├── auth.ts        # Login route
│   │   │   ├── customers.ts   # Customer CRUD + follow-ups
│   │   │   ├── products.ts    # Product CRUD + stock movements
│   │   │   └── challans.ts    # Sales challan draft/confirm/cancel
│   │   ├── middleware/
│   │   │   └── requireAuth.ts # JWT verification + role guard
│   │   └── index.ts           # Express app entry point
│   └── .env                   # Environment variables (not committed)
└── frontend/
    ├── src/
    │   ├── api/client.ts       # Axios instance with auth interceptor
    │   ├── context/AuthContext.tsx
    │   ├── components/Layout.tsx
    │   └── pages/
    │       ├── Login.tsx
    │       └── ...             # Customers, Products, Challans (in progress)
    └── .env
```

---

## Live Deployment

- **Live Frontend:** https://mini-erp-crm-eight.vercel.app
- **Live Backend API:** https://mini-erp-crm-rv47.onrender.com
- **GitHub Repository:** https://github.com/rasagnadolly/mini-erp-crm

> Note: The backend is hosted on Render's free tier, which spins down after periods of inactivity. The first request after idle time may take 30–60 seconds to respond while the server wakes up.

## Setup Instructions (Local Development)

### Prerequisites
- Node.js (v18+)
- A free [Neon](https://neon.tech) PostgreSQL database (or any PostgreSQL instance)

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd mini-erp-crm
```

### 2. Backend setup
```bash
cd backend
npm install
```

Create a `.env` file in `backend/`:
```
DATABASE_URL="postgresql://<user>:<password>@<host>/<db>?sslmode=require"
JWT_SECRET="your-random-secret-string"
PORT=4000
```

Push the schema and seed test users:
```bash
npx prisma generate
npx prisma db push
npm run seed
```

Start the backend:
```bash
npm run dev
```
Backend runs on `http://localhost:4000`.

### 3. Frontend setup
```bash
cd ../frontend
npm install
```

Create a `.env` file in `frontend/`:
```
VITE_API_URL=http://localhost:4000
```

Start the frontend:
```bash
npm run dev
```
Frontend runs on `http://localhost:5173`.

---

## Test Login Credentials

All seeded users share the password: **`password123`**

| Role      | Email                  |
|-----------|-------------------------|
| Admin     | admin@erp.com           |
| Sales     | sales@erp.com           |
| Warehouse | warehouse@erp.com       |
| Accounts  | accounts@erp.com        |

---

## API Overview

All endpoints (except `/auth/login`) require a `Bearer` JWT token in the `Authorization` header, obtained by logging in.

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/login` | Log in with email + password, returns JWT + user |

### Customers
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/customers` | Create a customer |
| GET | `/customers` | List customers (supports `search`, `status`, `page`, `limit`) |
| GET | `/customers/:id` | Get customer detail (includes follow-up notes) |
| PUT | `/customers/:id` | Update a customer |
| POST | `/customers/:id/followup` | Add a follow-up note |

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/products` | Create a product |
| GET | `/products` | List products (supports `search`, `lowStock`, `page`, `limit`) |
| GET | `/products/:id` | Get product detail |
| PUT | `/products/:id` | Update a product |
| POST | `/products/:id/stock-movement` | Log a stock IN/OUT movement (atomic, blocks negative stock) |

### Challans
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/challans` | Create a draft or confirmed challan (stores product name/price snapshot) |
| GET | `/challans` | List challans (supports `status`, `page`, `limit`) |
| GET | `/challans/:id` | Get challan detail |
| PUT | `/challans/:id/confirm` | Confirm a draft challan — atomically reduces stock, rejects if insufficient |
| PUT | `/challans/:id/cancel` | Cancel a challan — restores stock if it was confirmed |

A Postman collection covering all endpoints is included in the repository (`postman_collection.json`).

---

## Architecture Notes

- **Authentication**: Stateless JWT-based auth. Tokens are signed with a server-side secret and include the user's `role`, which is checked by middleware on protected routes.
- **Stock integrity**: Every stock-affecting operation (manual stock movement, challan confirm, challan cancel) runs inside a Prisma database transaction. Stock is re-checked at the moment of confirmation, never assumed from a prior read, to prevent negative stock or race conditions.
- **Product snapshots**: Challan line items store the product's name and price *at the time the challan was created* (`productNameSnapshot`, `unitPriceSnapshot`), separate from the live `Product` record. This preserves historical accuracy on old challans even if a product's price or name changes later.
- **Password hashing**: Passwords are hashed using Node's built-in `crypto.scryptSync` with a per-user random salt, verified using constant-time comparison (`timingSafeEqual`) to avoid timing attacks.

---

## Deployment Notes

- Frontend is ready for Vercel deployment.
- Backend is ready for Render deployment.
- Environment variables should be configured for both services.
- The app uses a PostgreSQL database via Prisma and expects a valid `DATABASE_URL`.

## Known Limitations / Incomplete Parts

- Dashboard analytics and charts are still minimal.
- PDF invoice export is not implemented yet.
- Product image upload to AWS S3 is not implemented yet.
- No automated test suite is included yet.
- Docker setup is not included yet.
- Backend is on Render's free tier and may cold-start after inactivity.

---

## Assumptions Made

- Challan numbers are auto-generated using a date + random-suffix format (`CH-YYYYMMDD-XXXX`) rather than a strictly sequential counter, to avoid race conditions under concurrent challan creation without additional locking.
- "Confirmed" challans that are later cancelled restore stock; draft challans that are cancelled do not affect stock (since stock was never deducted for them).
- All monetary values are stored as `Decimal` in the database to avoid floating-point rounding errors.