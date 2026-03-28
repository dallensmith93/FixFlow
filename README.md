# FixFlow

AI maintenance coordinator for property managers: tenant intake, classification, urgency, emergencies, work orders, vendor routing, and notification mocks.

## Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind, React Router
- **Backend:** FastAPI, SQLAlchemy 2 (async), Alembic, JWT auth
- **Data:** PostgreSQL 16
- **Jobs:** Celery + Redis

## Phase status

| Phase | Status |
|-------|--------|
| 1 Product planning | `docs/` |
| 2 Scaffold | This repo |
| 3–7 | Planned (intake chat, decision engine, vendor scheduling, dashboards, QA) |

## Prerequisites

- Docker (for Postgres + Redis)
- Python 3.11+
- Node 20+

## Quick start

1. **Infrastructure**

   ```bash
   cd C:\Users\Dallen\documents\FixFlow
   docker compose up -d
   ```

2. **Backend**

   ```bash
   cd backend
   copy .env.example .env
   python -m venv .venv
   .venv\Scripts\activate
   pip install -r requirements.txt
   alembic upgrade head
   python scripts\seed.py
   uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
   ```

3. **Worker (separate terminal)**

   ```bash
   cd backend
   .venv\Scripts\activate
   celery -A app.workers.celery_app:celery_app worker -l info
   ```

4. **Frontend**

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

Open [http://localhost:5173](http://localhost:5173). Sign in with `tenant@fixflow.local` / `password123` (see seed output for all accounts). Submit a request using the **Unit ID** printed by the seed script.

## Configuration

- Root `.env.example` mirrors `backend/.env.example`.
- `CORS_ORIGINS` is comma-separated.
- API lives at `http://127.0.0.1:8000` with prefix `/api/v1` (Vite proxies `/api` and `/health` in dev).

## Shared types

TypeScript definitions live in `shared/types/index.ts` and are aliased in the frontend as `@shared`. Update alongside `backend/app/models/enums.py` and Pydantic schemas when the domain changes.

## Documentation

- `docs/PRODUCT_SPEC.md` — personas, journeys, rules, emergencies, edge cases
- `docs/DATABASE_PLAN.md` — entities and indexes
- `docs/API_PLAN.md` — route map
- `docs/AUTOMATION_PLAN.md` — Celery tasks and notification events

## API docs

With the backend running: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
