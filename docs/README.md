# bdnews.pro documentation

This folder is the project handbook. It documents the current repository implementation and distinguishes working scaffold features from planned capabilities.

## Document index
- [Product and requirements](PRODUCT_AND_REQUIREMENTS.md)
- [System architecture](ARCHITECTURE.md)
- [Database design](DATABASE.md)
- [API reference](API.md)
- [Local development and deployment](DEVELOPMENT_AND_DEPLOYMENT.md)
- [Security and production readiness](SECURITY_AND_OPERATIONS.md)
- [Roadmap and backlog](ROADMAP.md)

## Current implementation snapshot
- Frontend: Next.js 14, React 18, TypeScript, client-rendered Bangla homepage.
- Backend: Python 3.12, FastAPI, SQLAlchemy 2.
- Database: PostgreSQL.
- Redis container is present for future caching/queues; the current API does not use it.
- Authentication: bearer JWT and Argon2 password hashing.
- Editorial API: draft, submitted, review decision, approval and publish endpoints.
- Homepage: static sample content; it is not yet connected to public article API.
- Media: referenced local image assets are not present in this repository snapshot.
- Deployment: Docker Compose starter for web, API, PostgreSQL and Redis.

## Important implementation caveats
1. ORM model definitions and database/001_initial_schema.sql are not aligned. ORM IDs are integers while the SQL design draft uses UUIDs for several entities. Do not apply the SQL draft to the live ORM database as-is.
2. FastAPI currently calls Base.metadata.create_all at startup; use versioned Alembic migrations before production.
3. First-admin bootstrap is an operational mechanism, not a complete account provisioning system. Disable or remove it after initial setup.
4. The frontend is a visual prototype with hard-coded content and missing local image assets. It is not a complete public news reader or CMS.
5. This codebase is an MVP scaffold, not production-ready software.

See the roadmap and security documents for launch blockers.
