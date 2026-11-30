# Development and deployment guide

## 1. Prerequisites
Recommended local tools:
- Git
- Docker Engine and Docker Compose v2
- Node.js 20+ and npm (frontend outside Docker)
- Python 3.12 and pip (backend outside Docker)
- PostgreSQL client tools (optional)

## 2. Clone and configure
~~~bash
git clone https://github.com/shimuls/bdnews-pro.git
cd bdnews-pro
cp .env.example .env
~~~
Edit .env and replace every example password and secret with unique random values. Do not commit .env.

## 3. Start the complete stack
~~~bash
docker compose up --build
~~~
Services:
- Frontend: http://localhost:3000
- FastAPI: http://localhost:8000
- OpenAPI docs: http://localhost:8000/docs
- Health: http://localhost:8000/health
- PostgreSQL: port 5432 is not published to the host in the current Compose file.
- Redis: no host port is published in the current Compose file.

Stop:
~~~bash
docker compose down
~~~

Stop and remove persistent data (destructive):
~~~bash
docker compose down -v
~~~

## 4. Backend development without Docker
~~~bash
cd backend
python -m venv .venv
# macOS/Linux
source .venv/bin/activate
# Windows PowerShell: .venv\\Scripts\\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
~~~
Set DATABASE_URL, JWT_SECRET, BOOTSTRAP_ADMIN_SECRET and CORS_ORIGINS in the environment. PostgreSQL must be available. Current app creates ORM tables at startup; this is not a production migration process.

## 5. Frontend development without Docker
~~~bash
npm install
npm run dev
~~~
The current homepage is a static prototype. It uses local image paths under public/images; the repository snapshot does not include all referenced images. Add approved brand assets and images or replace the paths before visual acceptance.

Production build:
~~~bash
npm run build
npm run start
~~~

## 6. VPS deployment outline
The current Compose file is a single-host development/staging baseline. For a public VPS:
1. Provision a supported Linux VPS and restrict SSH to trusted keys and networks.
2. Install Docker Engine and Compose v2 from official vendor instructions.
3. Create a non-root deployment account.
4. Clone the repository into a controlled deployment directory.
5. Configure production environment values in a protected .env file.
6. Add a reverse proxy (Nginx or Caddy) with valid TLS certificates.
7. Expose only 80/443 publicly. Keep PostgreSQL and Redis on the private Docker network.
8. Configure firewall rules, SSH hardening and automatic security updates.
9. Use persistent volumes and a tested off-host backup target.
10. Deploy with docker compose up -d --build.
11. Verify health, login, article lifecycle and public pages.
12. Configure monitoring, logs and alerting before public traffic is directed to the host.

Do not expose FastAPI, PostgreSQL or Redis ports directly to the public internet.

## 7. Backup and restore
The current Compose file uses named volume postgres_data. A backup process is not included. Establish scheduled database backups, encryption, off-host retention and periodic restore tests.

Example manual logical backup from a host with PostgreSQL client tools:
~~~bash
docker compose exec -T postgres pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB" > bdnews-backup.sql
~~~

Example restore into a prepared database (destructive to conflicting objects):
~~~bash
cat bdnews-backup.sql | docker compose exec -T postgres psql -U "$POSTGRES_USER" "$POSTGRES_DB"
~~~

Run backup/restore commands with environment values sourced safely; do not put passwords into shell history.

## 8. Troubleshooting
- API container exits: inspect docker compose logs api; confirm database credentials and required secrets.
- Database not ready: check docker compose ps and PostgreSQL health status.
- CORS error: verify CORS_ORIGINS matches browser origin exactly.
- Frontend build failure: check Node/npm version and package installation output.
- Homepage images missing: add files under public/images or update references.
- Schema mismatch: do not apply SQL design draft directly; reconcile ORM and SQL and migrate through Alembic.
