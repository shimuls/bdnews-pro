# bdnews.pro — Bangla News Portal MVP

A custom Bangla-first news portal starter for Bangladesh. The project contains a Next.js frontend prototype, Python FastAPI backend, PostgreSQL persistence layer, Docker Compose environment and technical documentation.

## Technology stack
- Frontend: Next.js 14, React 18, TypeScript, CSS
- Backend: Python 3.12, FastAPI, SQLAlchemy 2, Pydantic
- Database: PostgreSQL 16
- Cache/queue foundation: Redis 7 (provisioned but not yet used by the API)
- Authentication: JWT bearer tokens and Argon2 password hashing
- Deployment starter: Docker Compose for a single VPS

## Quick start

Requirements: Docker Engine and Docker Compose v2.

~~~bash
git clone https://github.com/shimuls/bdnews-pro.git
cd bdnews-pro
cp .env.example .env
~~~

Edit .env and replace every sample password and secret. Then:

~~~bash
docker compose up --build
~~~

- Frontend: http://localhost:3000
- API: http://localhost:8000
- Interactive API docs: http://localhost:8000/docs
- Health: http://localhost:8000/health

## Repository structure

~~~text
.
├── backend/                 # FastAPI application, models, schemas and routes
├── database/                # Broader SQL schema design draft
├── docs/                    # Product, architecture, API, DB, deployment and roadmap
├── src/app/                 # Next.js homepage and global layout/styles
├── .env.example
├── docker-compose.yml
└── README.md
~~~

## Documentation

Start at [docs/README.md](docs/README.md).

- [Product scope and requirements](docs/PRODUCT_AND_REQUIREMENTS.md)
- [System architecture](docs/ARCHITECTURE.md)
- [Database design and schema caveats](docs/DATABASE.md)
- [API reference](docs/API.md)
- [Development and VPS deployment](docs/DEVELOPMENT_AND_DEPLOYMENT.md)
- [Security and operations](docs/SECURITY_AND_OPERATIONS.md)
- [Roadmap and backlog](docs/ROADMAP.md)

## Current API capabilities

The API includes first-admin bootstrap, login, current-user lookup, category listing/creation, public published-article listing/detail, newsroom article create/update, submit for review, editorial decision and publish operations under /api/v1.

Create the first administrator by calling POST /api/v1/auth/bootstrap-admin with the configured BOOTSTRAP_ADMIN_SECRET. Disable or remove this bootstrap mechanism after initial setup.

## Current status and important caveats

This is an **early development scaffold**, not a production-ready news publishing platform.

- Homepage content is hard-coded sample data; frontend/API integration is pending.
- Referenced homepage image assets are not yet included.
- SQL schema draft and SQLAlchemy ORM models are inconsistent, including primary-key type differences. Do not apply the SQL draft directly to the current ORM database.
- API currently creates ORM tables at startup for development convenience. Alembic migrations are required before production.
- CMS UI, media upload, article revision history, fine-grained permissions, rate limiting, MFA, session revocation, scheduled publishing, automated tests, monitoring and backup automation remain to be implemented.
- Redis is included in Compose but is not yet used by the application.
- Current Compose file is a single-host baseline; public VPS deployment needs reverse proxy, TLS, firewall restrictions, backup and monitoring configuration.

See [Security and operations](docs/SECURITY_AND_OPERATIONS.md) and [Roadmap](docs/ROADMAP.md) for launch blockers and the proposed delivery sequence.

## Development notes

Backend dependencies: backend/requirements.txt.  
Frontend dependencies and scripts: package.json.  
Environment variable template: .env.example.

Do not commit real secrets, production data or unlicensed editorial media.
