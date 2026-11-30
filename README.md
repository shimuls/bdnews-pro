# bdnews.pro — Bangla News Portal MVP

Initial custom news portal starter for Bangladesh. Frontend: Next.js 14 + TypeScript. Backend: Python 3.12 + FastAPI + SQLAlchemy. Database: PostgreSQL. Redis is included in Docker Compose for future caching/queues.

## Requirements
- Docker + Docker Compose v2 (recommended), or Node.js 20 and Python 3.12
- Copy `.env.example` to `.env` and replace every secret/password before starting.

## Run with Docker
```bash
cp .env.example .env
docker compose up --build
```
Frontend: http://localhost:3000
API docs: http://localhost:8000/docs
Health: http://localhost:8000/health

## Backend
The API currently provides bootstrap-admin, login, current-user, categories, public article listing/detail, and newsroom article create/update/submit/review/publish endpoints under `/api/v1`.

Create the first administrator by POSTing to `/api/v1/auth/bootstrap-admin` with the configured `BOOTSTRAP_ADMIN_SECRET`.

## Important
This is an early development scaffold, not production-ready software. Before public launch, add Alembic migrations, comprehensive tests, hardened RBAC, rate limiting, MFA/session revocation, media storage and validation, article revision workflow, scheduling worker, monitoring, backups, and connect the frontend to the API. Demo homepage content is static placeholder content.
