# System architecture

## 1. Architecture summary

The application follows a browser + API + relational database pattern.

~~~text
Reader / Newsroom browser
          |
          | HTTPS
          v
   Reverse proxy (Nginx/Caddy)
          |
          +----------------------+
          |                      |
          v                      v
 Next.js web :3000         FastAPI :8000
          |                      |
          | API requests         | SQLAlchemy
          +--------------------->|
                                 v
                           PostgreSQL :5432

                      Redis :6379
                 (reserved for cache/queues;
                  not used by current API)
~~~

Docker Compose currently defines:
- web: Next.js frontend.
- api: FastAPI application.
- postgres: persistent PostgreSQL database.
- redis: Redis with append-only persistence enabled.

The reverse proxy and TLS termination are not included in the current Compose file. They should be configured for a public VPS deployment.

## 2. Frontend
Technology: Next.js 14, React 18, TypeScript, CSS and Lucide icons.

Key files:
- src/app/layout.tsx: root document, Bangla language attribute and metadata.
- src/app/page.tsx: homepage prototype, navigation, sample news and client-side interactions.
- src/app/globals.css: responsive styles and layout.

The homepage uses a local sample-news array and local image paths. It does not call FastAPI public-news endpoints. Next step: typed API clients, loading/error states, category routes and article detail routes.

## 3. Backend
Technology: Python 3.12, FastAPI, SQLAlchemy 2, Pydantic Settings, python-jose and Argon2.

Key files:
- backend/app/main.py: app creation, CORS, lifespan and health endpoint.
- backend/app/config.py: environment-backed settings.
- backend/app/database.py: engine, session factory and dependency.
- backend/app/models.py: ORM entities and editorial status enum.
- backend/app/schemas.py: request/response validation.
- backend/app/security.py: password hashing and JWT utilities.
- backend/app/deps.py: bearer-token user lookup and role dependency.
- backend/app/routes.py: API route handlers.

The app currently creates ORM tables at startup using Base.metadata.create_all. This is a temporary development convenience. Production schema changes must use Alembic migrations.

## 4. Request flows

### Public story listing
1. Browser requests GET /api/v1/public/articles.
2. FastAPI validates query parameters.
3. SQLAlchemy selects only records with published status.
4. API serializes records through ArticleOut.
5. Frontend renders the response.

### Reporter submission
1. Reporter signs in through /api/v1/auth/login.
2. Reporter creates an article through POST /api/v1/cms/articles.
3. Reporter submits it through POST /api/v1/cms/articles/{id}/submit.
4. API checks ownership and current state, then changes status to submitted.
5. An audit event is written.

### Editorial review and publication
1. Editor loads the newsroom queue.
2. Editor calls review endpoint with X-Editorial-Decision.
3. API checks editor role and current article state.
4. Decision changes status to approved, returned or rejected.
5. An editor publishes an approved story.
6. Public endpoints expose the article after status becomes published.

## 5. Environment configuration

| Variable | Purpose |
|---|---|
| POSTGRES_DB | Database name |
| POSTGRES_USER | Database user |
| POSTGRES_PASSWORD | Database password |
| DATABASE_URL | SQLAlchemy PostgreSQL URL |
| JWT_SECRET | JWT signing secret |
| BOOTSTRAP_ADMIN_SECRET | First-admin setup secret |
| CORS_ORIGINS | Comma-separated allowed browser origins |
| NEXT_PUBLIC_SITE_URL | Public frontend base URL |

Use unique high-entropy secrets for each environment. Never commit .env.

## 6. Design decisions and constraints
- Custom CMS: editorial workflow and content model are owned by the project.
- FastAPI: Python REST API with interactive OpenAPI docs.
- PostgreSQL: primary relational store.
- Redis: included for future cache and background jobs, but not currently integrated.
- VPS: Docker Compose provides a simple single-host starting point, not high availability.
- Bangla-first: root document uses lang="bn" and visible interface content is Bangla.

## 7. Architecture evolution
1. Align ORM and SQL schema; add Alembic.
2. Integrate frontend and build protected newsroom interface.
3. Add media storage and image processing.
4. Add Redis-backed cache and background workers where needed.
5. Add search, sitemap, RSS, analytics and notification services.
6. Separate database, object storage and application instances if traffic or availability needs outgrow one VPS.
