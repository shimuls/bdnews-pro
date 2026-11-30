# Newsroom implementation notes

## Permission model
Protected CMS routes evaluate permission codes stored in roles, permissions and role_permissions. The application seeds the standard role matrix at startup.

| Role | Intended scope |
|---|---|
| super_admin / admin | Full access |
| chief_editor | Editorial review, publishing, scheduling, categories and user provisioning |
| editor | Review, publishing and scheduling |
| reporter / journalist | Create and edit own drafts, submit for review |
| photojournalist | Media access and own newsroom reading |

User and role APIs: GET /api/v1/cms/roles, GET /api/v1/cms/users and POST /api/v1/cms/users. User creation requires user.manage.

## Editorial lifecycle
Reporter creates a draft → submits → editor approves, returns or rejects → editor publishes immediately or schedules. Only approved stories can be published or scheduled. Celery Beat checks due stories every minute; a Celery worker publishes them. PostgreSQL status and scheduled_at are the source of truth.

## Revision history
JSON snapshots are recorded before edits and workflow transitions. Revisions are listed by article ID. Restore creates a pre-restore snapshot, applies the selected content snapshot and resets the article to draft so it must pass editorial review again.

## Media library
Uploads are capped at 10 MB, decoded and verified by Pillow, and accepted only for JPEG, PNG or WebP. Files receive random storage keys and metadata is stored in PostgreSQL. The API serves the mounted media directory under /media. Back up the media_data volume.

## Public site integration
The homepage fetches published articles from FastAPI. Article detail pages fetch by slug on the server. NEXT_PUBLIC_API_URL is used by browser requests; API_INTERNAL_URL is used by server-side Next.js requests within Compose.

## Staging checklist
1. Set unique secrets in .env and configure the public API URL.
2. Run docker compose build and docker compose up in staging.
3. Bootstrap the first super administrator, then disable/remove the bootstrap endpoint.
4. Create editor and reporter accounts through the protected user API.
5. Test permission denials and allowed actions for each role.
6. Test uploads, revision history, review decisions and scheduled publication.
7. Back up PostgreSQL and media_data.
8. Put a TLS reverse proxy in front of public endpoints and restrict database/Redis access.

## Remaining work before a large newsroom launch
Add rich-text/block editing, in-editor media selection, full user-management screens, revision comparison/restore screens, audit-log search, rate limiting, refresh-token/session revocation, MFA, automated integration tests and production object storage.
