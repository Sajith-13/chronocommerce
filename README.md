# ChronoCommerce

Bi-temporal e-commerce engine with PostgreSQL temporal pricing and a cryptographic audit ledger.

## Stack
- Next.js + TypeScript frontend
- Express + TypeScript backend
- PostgreSQL + pgcrypto
- Prisma ORM for standard queries
- bcrypt + JWT authentication

## Quick start
1. Copy `.env.example` to `.env` and set `DATABASE_URL` and `JWT_SECRET`.
2. Create a PostgreSQL database.
3. Run `psql "$DATABASE_URL" -f migrations/001_init.sql`.
4. In `backend`: `npm install && npm run dev`.
5. In `frontend`: `npm install && npm run dev`.

Backend defaults to `http://localhost:4000`; frontend to `http://localhost:3000`.
