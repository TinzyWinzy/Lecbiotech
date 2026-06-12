# LECBiotec

A full-stack e-commerce and inventory management platform for biotech products. Built as a Progressive Web App (PWA) with admin dashboard, payment integration, and stock tracking.

## Architecture

```
lecbiotech/
├── backend/           (Node.js + Express API)
│   ├── server.js
│   ├── config/        (DB, env)
│   ├── controllers/   (Route handlers)
│   ├── middleware/    (Auth, errors, advanced queries)
│   ├── models/        (Mongoose schemas)
│   ├── routes/        (Express routers)
│   └── utils/         (Helpers, integrations)
└── frontend/          (Next.js 16 PWA)
    ├── app/           (App router pages)
    ├── components/    (React components)
    ├── lib/           (API client, utils)
    └── types/         (TypeScript types)
```

## Tech Stack

**Backend**: Node.js 20+, Express 4, MongoDB (Mongoose 9), JWT auth, Paynow Zimbabwe, Nodemailer
**Frontend**: Next.js 16, React 19, TypeScript, TanStack Query, Tailwind CSS 4, Axios, Zod
**DevOps**: Docker, PM2, Jest + Supertest, GitHub Actions-ready

## Quick Start (Docker)

```bash
# 1. Copy env template
cp .env.example .env
# Edit .env with real secrets

# 2. Start the full stack
docker compose up -d

# API:      http://localhost:5000
# Frontend: http://localhost:3000
# Mongo:    localhost:27017
```

## Local Development

### Backend
```bash
npm install
cp .env.example config/config.env
# Edit config/config.env

# Make sure MongoDB is running locally
npm run dev
```

### Frontend
```bash
cd frontend
npm install
echo "NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1" > .env.local
npm run dev
```

### Seed Data
```bash
# Import sample products + admin user
node seeder.js -i

# Destroy all data
node seeder.js -d
```

## Testing

```bash
# Run all tests (requires MongoDB)
npm test

# Watch mode
npm run test:watch

# Single test file
npx jest tests/orders.test.js
```

Tests use the `tests/helpers.js` shared utilities. They expect MongoDB at `MONGO_URI_TEST` or fallback to `mongodb://localhost:27017/lecbiotec_test`.

## API Endpoints

### Health
- `GET /api/v1/health` — Service health check

### Auth (`/api/v1/auth`)
- `POST /register` — Create account
- `POST /login` — Email/password login
- `GET /me` — Current user (auth)
- `GET /logout` — Clear cookie (auth)
- `PUT /updatedetails` — Update name/email (auth)
- `PUT /updatepassword` — Change password (auth)
- `POST /forgotpassword` — Email reset link
- `PUT /resetpassword/:token` — Reset password

### Products (`/api/v1/products`)
- `GET /` — List with pagination, filter, fuzzy search
- `GET /:id` — Single product
- `POST /` — Create (admin)
- `PUT /:id` — Update (admin)
- `DELETE /:id` — Delete (admin)
- `PUT /:id/photo` — Upload image (admin)
- `GET /:productId/reviews` — Reviews for a product

### Reviews (`/api/v1/reviews`)
- `GET /` — All reviews
- `POST /` — Create (auth)
- `GET /:id` — Single
- `PUT /:id` — Update own (auth)
- `DELETE /:id` — Delete own (auth)

### Orders (`/api/v1/orders`)
- `GET /` — All orders (admin/MNGMT/DISP)
- `POST /` — Create order (auth)
- `GET /myorders` — Current user's orders (auth)
- `GET /:id` — Single (owner/admin)
- `PUT /:id/pay` — Mark paid (auth)
- `PUT /:id/deliver` — Mark delivered (admin/DISP)
- `PUT /:id/status` — Update status: Processing|Shipped|Delivered|Cancelled
- `PUT /:id/pop` — Upload proof of payment
- `POST /:id/paynow` — Initiate Paynow payment
- `POST /paynow/update` — Paynow webhook

### Analytics (`/api/v1/analytics`)
- `GET /orders` — Revenue, avg order, delivery time
- `GET /stock` — Stock per branch

### Users (`/api/v1/users`)
- `GET /` — List customers (admin/MNGMT)
- `POST /` — Create (admin)
- `GET /:id` — Single
- `PUT /:id` — Update
- `DELETE /:id` — Delete

## User Roles

| Role | Description |
|------|-------------|
| `user` / `client` | Customer (default) |
| `DISP` | Dispatch operator |
| `SALES` | Sales staff |
| `STORES` | Warehouse/stores staff |
| `MNGMT` | Management |
| `admin` | Full access |

## Production Deployment

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for:
- Digital Ocean droplet setup
- PM2 process management
- NGINX reverse proxy
- SSL with Let's Encrypt
- MongoDB backup strategy

## Security Features

- JWT auth with HTTP-only cookies
- bcrypt password hashing
- Helmet security headers
- XSS sanitization (body, query, params)
- NoSQL injection prevention
- HTTP parameter pollution protection
- Rate limiting (100 req/10 min)
- CORS allowlist
- File upload size limits

## API Documentation

Swagger UI is available at `http://localhost:5000/api-docs` when the server is running.
