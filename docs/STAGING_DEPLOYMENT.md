# Temporary staging deployment

This configuration is for an isolated staging instance, not production. It uses
its own PostgreSQL database/volumes and exposes the app through Caddy with automatic
HTTPS. The default hostname is `staging.bdnews.pro`; change it consistently if
you choose another staging hostname.

## Prerequisites

- A Linux VPS with Docker Engine and the Compose v2 plugin.
- A DNS A record for `staging.bdnews.pro` pointing to the VPS public IPv4 address
  (and an AAAA record only if IPv6 is configured correctly).
- Inbound TCP 80 and 443 allowed by the VPS/cloud firewall.
- An email address for ACME certificate notices.

## Configure and launch

```bash
git clone https://github.com/shimuls/bdnews-pro.git
cd bdnews-pro
cp .env.staging.example .env.staging
```

Edit `.env.staging`. Generate independent random values for the database password,
JWT secret and bootstrap secret. URL-encode special characters in the password
inside DATABASE_URL. Set STAGING_DOMAIN, ACME_EMAIL, CORS_ORIGINS,
NEXT_PUBLIC_SITE_URL and NEXT_PUBLIC_API_URL to the actual staging hostname.

Do not commit `.env.staging`; it contains secrets. Then:

```bash
docker compose --env-file .env.staging -f docker-compose.yml -f compose.staging.yml config
docker compose --env-file .env.staging -f docker-compose.yml -f compose.staging.yml up -d --build
docker compose --env-file .env.staging -f docker-compose.yml -f compose.staging.yml exec api alembic upgrade head
docker compose --env-file .env.staging -f docker-compose.yml -f compose.staging.yml ps
```

Create the first admin by calling `POST /api/v1/auth/bootstrap-admin` on the
staging API with the bootstrap secret and a unique admin password. Use a dedicated
staging account, not a production account. After bootstrap, rotate/remove the
bootstrap secret according to the deployment hardening plan.

Optional demo data: only after confirming this is the disposable staging database,
set `BDNEWS_ALLOW_DEMO_SEED=true` and `DEMO_AUTHOR_EMAIL` for the existing
staging admin, then run `python -m scripts.seed_demo` inside the API container.
Never seed production.

## Verify

- `https://staging.bdnews.pro` loads the portal.
- `https://staging.bdnews.pro/health` returns API health JSON.
- `https://staging.bdnews.pro/docs` loads FastAPI docs (restrict or disable docs
  before public launch).
- Test login, category list, article create/submit/review/publish, public article
  detail and media upload.
- Inspect `docker compose ... logs --tail=200 caddy api web worker scheduler`.

## Stop and clean up

```bash
docker compose --env-file .env.staging -f docker-compose.yml -f compose.staging.yml down
```

To destroy staging data as well (DESTRUCTIVE; removes staging DB, media and Redis
volumes), add `-v`. Do not do this if the volumes contain anything to retain.

The assistant cannot provision the VPS, change DNS, or issue certificates without
authorized access to the hosting/DNS accounts. Do not send passwords or private keys
in chat.
