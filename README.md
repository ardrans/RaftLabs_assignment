# 🍔 Food Delivery — Order Management App

A full-stack Food Delivery Order Management application built as a Senior Full Stack Developer assessment.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS, React Router v6 |
| State | React Context API |
| Real-Time | Socket.IO Client |
| HTTP | Axios |
| Frontend Tests | Vitest + React Testing Library |
| Backend | Node.js, Express.js |
| ORM | Prisma |
| Database | PostgreSQL |
| Real-Time Server | Socket.IO |
| Backend Tests | Jest + Supertest |
| Deployment | Render (Web Service + Static Site + PostgreSQL) |

## Features

- 🍕 Browse food menu with category filters
- 🛒 Add/remove items, adjust quantities in cart
- 📦 Checkout with delivery details
- 📍 Real-time order status tracking via WebSockets
- ✅ TDD — unit and integration tests for API and UI

## Local Setup

### Prerequisites
- Node.js v18+
- PostgreSQL (local) or Render PostgreSQL instance

### 1. Clone & Install

```bash
git clone https://github.com/<your-username>/RaftLabs_assignment.git
cd RaftLabs_assignment

# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install
```

### 2. Configure Environment

**Backend** — copy `.env.example` to `.env`:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/food_delivery"
PORT=5000
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

**Frontend** — copy `.env.example` to `.env`:
```env
VITE_API_URL=http://localhost:5000/api/v1
VITE_SOCKET_URL=http://localhost:5000
```

### 3. Database Setup

```bash
cd backend
npx prisma migrate dev --name init
npx prisma db seed
```

### 4. Run Development Servers

```bash
# Backend (from /backend)
npm run dev

# Frontend (from /frontend)
npm run dev
```

Frontend: http://localhost:5173  
Backend API: http://localhost:5000/api/v1

### 5. Run Tests

```bash
# Backend tests
cd backend && npm test

# Frontend tests
cd frontend && npm test
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/menu` | Get all menu items |
| GET | `/api/v1/menu/:id` | Get single menu item |
| POST | `/api/v1/orders` | Place a new order |
| GET | `/api/v1/orders/:id` | Get order with items |
| PATCH | `/api/v1/orders/:id/status` | Update order status |

## Architecture

```
frontend/         React + Vite + Tailwind
backend/          Express + Prisma + Socket.IO
  prisma/         Schema + migrations + seed
  src/
    routes/       Express routers
    controllers/  Request handlers
    services/     Business logic + Prisma queries
    middleware/   Validation, error handling
    socket/       Socket.IO event management
    schemas/      Zod validation schemas
```

## Deployed Application

- **Frontend**: [Link]
- **Backend API**: [Link]

## License

MIT
