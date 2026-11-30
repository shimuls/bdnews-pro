# Render staging deployment
This Blueprint provisions an isolated staging stack in Singapore:
- Portal: `staging.bdnews.pro`
- API: `api-staging.bdnews.pro`
- Managed PostgreSQL and Redis-compatible Key Value
- Celery worker and scheduler
- 1 GB persistent media disk attached to the API

## Deploy
1. Sign in to Render and connect the GitHub account with access to
   `shimuls/bdnews-pro`.
2. Choose **New > Blueprint**, select this repository and branch `main`.
3. Review the paid resource plans and charges before confirming.
4. Wait for database, Key Value and app services to become healthy.
5. Add the DNS records Render displays for `staging.bdnews.pro` and
   `api-staging.bdnews.pro`. Do not change the apex `bdnews.pro` record.
6. Wait for domain verification and TLS issuance.
7. Create a dedicated staging administrator using the generated bootstrap secret.
8. Run the demo seeder only against this staging database.

## Notes
- Render charges for paid starter services and persistent storage. Check current
  pricing before provisioning and delete resources when finished if no longer needed.
- Postgres and Key Value accept private network connections only.
- Backend normalizes Render's `postgresql://` connection URL to psycopg 3.
- Do not use production credentials or production data in staging.
- Migrations currently run at API container startup; move them to a controlled
  pre-deploy migration step before production.
