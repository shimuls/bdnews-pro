# bdnews.pro — Bangla News Portal

Custom Bangla-first news portal and newsroom CMS for Bangladesh.

## Stack
- Frontend: Next.js 14, React 18, TypeScript
- Backend: Python 3.12, FastAPI, SQLAlchemy 2, Pydantic
- Database: PostgreSQL 16 with Alembic migrations

A separate PHP, MySQL and React build for Namecheap shared hosting lives in `PHP/`. Local development for that build uses Docker Compose. See `PHP/README.md`.
- Background jobs: Celery worker + Celery Beat, Redis broker
- Media: verified JPEG/PNG/WebP uploads on a persistent Docker volume
- Authentication: JWT bearer tokens and Argon2 password hashing

## Quick start
Requirements: Docker Engine and Docker Compose v2.

~~~bash
git clone https://github.com/shimuls/bdnews-pro.git
cd bdnews-pro
cp .env.example .env
~~~

Set strong unique values for POSTGRES_PASSWORD, JWT_SECRET and BOOTSTRAP_ADMIN_SECRET. For a real domain, also set NEXT_PUBLIC_SITE_URL, NEXT_PUBLIC_API_URL and CORS_ORIGINS to your HTTPS domain (for example https://bdnews.pro and https://bdnews.pro/api/v1). The browser-facing NEXT_PUBLIC_API_URL must never point to localhost on a remote deployment. Then run:

~~~bash
docker compose up --build
~~~

- Public portal: http://localhost:3000
- Newsroom CMS: http://localhost:3000/cms
- FastAPI: http://localhost:8000
- API docs: http://localhost:8000/docs

## First administrator
Call POST /api/v1/auth/bootstrap-admin with bootstrap_secret, full_name, email and a password of at least 12 characters. Protect the bootstrap secret and disable/remove the bootstrap endpoint after initial provisioning.

## Newsroom capabilities
- Permission-based role checks backed by roles, permissions and role_permissions.
- Roles: super_admin, admin, chief_editor, editor, reporter, journalist and photojournalist.
- User provisioning: GET /api/v1/cms/roles, GET /api/v1/cms/users and POST /api/v1/cms/users (requires user.manage).
- Article lifecycle: draft, submitted, approved, returned, rejected, scheduled and published.
- Revision snapshots are recorded before edits and workflow transitions. Read history at GET /api/v1/cms/articles/{id}/revisions; privileged restoration is available through the restore endpoint.
- Media library: GET /api/v1/media and POST /api/v1/media/upload. Uploads accept verified JPEG, PNG or WebP files up to 10 MB.
- Scheduling: approved articles accept an ISO-8601 timestamp with timezone. Celery Beat checks due articles every minute and the Celery worker publishes them.
- Public homepage and article detail pages consume published content from FastAPI.

## Operations and caveats
- Compose services: web, api, PostgreSQL, Redis, Celery worker and Celery Beat.
- Media is stored in media_data. Back up this volume together with PostgreSQL.
- NEXT_PUBLIC_API_URL is browser-accessible; API_INTERNAL_URL is used for Next.js server-side article requests inside Docker.
- The Alembic foundation migration creates SQLAlchemy metadata. The older database/001_initial_schema.sql is a design draft and must not be applied to this ORM database.
- Back up any existing database and verify Alembic migration in staging before production.
- The CMS UI is an initial newsroom workspace. User provisioning and revision restore are API capabilities; full UI screens, rich-text editing, in-editor media selection and audit-log browsing remain follow-up work.
- Local media storage suits a single VPS. Use shared object storage for multiple app instances.
- The code has not been run through a full production deployment or automated integration test suite in this environment. Validate docker compose build and docker compose up in staging.

## Documentation
- docs/README.md — documentation index
- docs/NEWSROOM_IMPLEMENTATION.md — newsroom implementation notes
- docs/DELIVERY_ROADMAP.md — phased product and production delivery plan
