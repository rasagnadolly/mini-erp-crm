# Mini ERP + CRM Operations Portal

A polished Mini ERP & CRM portal built for wholesale distribution businesses. This project combines a React + TypeScript frontend with a Node.js + Express backend, PostgreSQL database, Prisma ORM, and JWT-based authentication.

## Key Features

- Role-based access control for Admin, Sales, Warehouse, and Accounts users.
- Customer CRM with search, filters, and follow-up notes.
- Product catalog with stock tracking and low-stock alerts.
- Sales challan workflow with draft, confirm, and cancel states.
- Immutable stock movement audit log for every inventory change.
- Modern admin dashboard UI with responsive sidebar navigation.

## Tech Stack

**Backend**

- Node.js + TypeScript
- Express.js
- Prisma ORM
- PostgreSQL
- JWT authentication

**Frontend**

- React + TypeScript
- Vite
- React Router
- Axios

## Project Structure

```
mini-erp-crm/
├── backend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src/
│   │   ├── index.ts
│   │   ├── middleware/
│   │   │   └── requireAuth.ts
│   │   └── routes/
│   │       ├── auth.ts
│   │       ├── customers.ts
│   │       ├── products.ts
│   │       └── challans.ts
│   └── .env
└── frontend/
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts
    ├── index.html
    ├── src/
    │   ├── App.tsx
    │   ├── main.tsx
    │   ├── index.css
    │   ├── api/
    │   │   ├── client.ts
    │   │   ├── customers.ts
    │   │   ├── products.ts
    │   │   └── challans.ts
    │   ├── components/
    │   │   └── Layout.tsx
    │   ├── context/
    │   │   └── AuthContext.tsx
    │   └── pages/
    │       ├── Login.tsx
    │       ├── Customers.tsx
    │       ├── customerDetail.tsx
    │       ├── Products.tsx
    │       ├── Challans.tsx
    │       └── ChallanDetail.tsx
    └── .env
```

## Local Setup

### 1. Clone repository

```bash
git clone <your-repo-url>
cd mini-erp-crm
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
DATABASE_URL="postgresql://<user>:<password>@<host>/<db>?sslmode=require"
JWT_SECRET="your-secret"
PORT=4000
```

Run Prisma and seed example users:

```bash
npx prisma generate
npx prisma db push
npm run seed
```

Start backend server:

```bash
npm run dev
```

### 3. Frontend setup

```bash
cd ../frontend
npm install
```

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:4000
```

Start frontend:

```bash
npm run dev
```

## Demo Credentials

| Role | Email | Password |
|------|------------------|-------------|
| Admin | admin@erp.com | password123 |
| Sales | sales@erp.com | password123 |
| Warehouse | warehouse@erp.com | password123 |
| Accounts | accounts@erp.com | password123 |

## API Overview

### Authentication
- `POST /auth/login` — Log in and receive a JWT token.

### Customers
- `GET /customers` — List customers.
- `GET /customers/:id` — Get customer detail.
- `POST /customers` — Create customer.
- `PUT /customers/:id` — Update customer.
- `POST /customers/:id/followup` — Add follow-up note.

### Products
- `GET /products` — List products.
- `GET /products/:id` — Get product detail.
- `POST /products` — Create product.
- `PUT /products/:id` — Update product.
- `POST /products/:id/stock-movement` — Log stock IN/OUT movement.

### Challans
- `GET /challans` — List challans.
- `GET /challans/:id` — Get challan detail.
- `POST /challans` — Create challan draft or confirm.
- `PUT /challans/:id/confirm` — Confirm challan.
- `PUT /challans/:id/cancel` — Cancel challan.

## Notes

- The app uses Prisma with PostgreSQL.
- Backend auth uses JWT and role-based access control.
- Challans store snapshot product details for auditability.
- Confirmed challans affect stock; cancelled confirmed challans restore stock.

## Deployment

- Frontend is ready for Vercel.
- Backend is ready for Render.
- Ensure environment variables are configured before deploying.
