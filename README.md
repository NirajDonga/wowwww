# Wealthwise — MERN Personal Finance Manager

A runnable modular-monolith starter for personal expense tracking, budgets, savings goals, analytics, CSV import, Excel/PDF exports, and in-app notifications.

## Requirements
- Node.js 20+ and npm
- MongoDB Atlas database and connection string

## 1. Configure MongoDB Atlas
1. Create a MongoDB Atlas cluster.
2. Create a database user and allow your development IP in Network Access.
3. Copy the Node.js connection string.
4. Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI`.
5. Set a long random `JWT_SECRET` (at least 32 characters).

## 2. Install
From the project root:

```bash
npm install
npm run install:all
```

## 3. Run
```bash
npm run dev
```

Open **http://localhost:3000**. The Vite frontend runs on port 3000 and proxies `/api` requests to the backend on port 5000.

Health check: http://localhost:5000/api/v1/health

## Demo flow
1. Register a user.
2. Add expenses and categories.
3. Create a monthly budget and savings goal.
4. View dashboard analytics.
5. Import a CSV using the sample format below.
6. Export expenses as Excel or PDF.

### CSV format
Required headers: `amount,date,description,category`
Optional headers: `merchant,paymentMethod,currency`

Example:
```csv
amount,date,description,category,merchant,paymentMethod,currency
450,2026-12-01,Groceries,Food,Local Market,UPI,INR
120,2026-12-02,Metro ticket,Transport,Metro,Card,INR
```

## Features
- JWT authentication in secure HTTP-only cookies
- User-scoped expense, budget, goal and notification records
- Expense CRUD, filtering and pagination
- CSV expense import with row-level validation and duplicate check
- Dashboard totals and category breakdown
- Budget progress and threshold notifications
- Savings goals
- Excel and PDF exports
- Responsive dashboard UI

## Important production notes
This is a practical project starter, not a regulated banking product. Before production use, add email verification/password reset, refresh-token rotation, stronger audit logging, automated backups, security review, rate limiting at the edge, and formal privacy/retention policies. Bank account connectivity is intentionally not simulated. CSV import is a manual statement import.

## Ports
- Frontend: `http://localhost:3000`
- Backend: `http://localhost:5000`
- MongoDB: MongoDB Atlas
