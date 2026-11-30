# bdnews.pro — Delivery Roadmap

This roadmap is the implementation baseline for the public Bangla news portal and newsroom CMS. A milestone is complete only after its acceptance checks pass in CI and staging.

## Milestone 1 — Security and database foundation
- [x] Prevent bootstrap-admin from creating a second super administrator.
- [x] Restrict role assignment by the acting administrator's role.
- [x] Remove user-management permission from the chief-editor role until a dedicated safe provisioning policy is available.
- [x] Enforce article ownership/editorial visibility for revision history.
- [x] Prevent non-editorial users from restoring published article revisions.
- [x] Make the initial migration downgrade fail safe instead of dropping every table.
- [x] Add initial backend security unit tests and GitHub Actions CI workflow.
- [ ] Replace metadata-driven initial migration with explicit, reviewed Alembic operations. The initial downgrade is now deliberately non-destructive and refuses to drop application tables.
- [ ] Add database-backed API tests for RBAC, bootstrap concurrency, revision ownership and workflow transitions.
- [ ] Add login rate limiting, session revocation, refresh-token rotation, MFA and secure cookie-based sessions.
- [ ] Add secret-strength validation and production startup checks.

Acceptance: CI passes; each role is tested against allowed and denied operations; migration upgrade is verified against a staging database backup.

## Milestone 2 — Complete newsroom CMS
- [ ] Structured rich-text/block editor with safe rendering and server-side sanitization.
- [ ] Media picker, cover image, captions, credits and image galleries.
- [ ] User administration: create, edit, deactivate, role assignment and password reset.
- [ ] Revision timeline, side-by-side comparison and controlled restore.
- [ ] Audit log viewer with filters and actor/action/date search.
- [ ] Editorial assignments, review notes and draft autosave.
- [ ] Category management and newsroom dashboard filters.

Acceptance: reporters cannot publish; editors cannot create super administrators; every important content action is auditable; editor can compose a complete article using media assets.

## Milestone 3 — Public portal
- [ ] Dynamic category navigation sourced from the API.
- [ ] Category archive, pagination, search and article recommendations.
- [ ] Breaking-news ticker and featured-story management.
- [ ] SEO metadata, canonical URLs, Open Graph, sitemap.xml and robots.txt.
- [ ] Structured data for articles and social sharing.
- [ ] Responsive image sizes, lazy loading and accessible navigation.
- [ ] Approved logo and production image assets committed under public/images.

Acceptance: public pages render published stories only, are responsive and pass SEO, accessibility and performance checks.

## Milestone 4 — Production infrastructure
- [ ] VPS deployment with reverse proxy, TLS and security headers.
- [ ] Remove direct public exposure of API, database and Redis; expose only proxy routes.
- [ ] Health/readiness checks and dependency-aware startup.
- [ ] Automated PostgreSQL and media backups with restore drills.
- [ ] Structured logs, error reporting, uptime and worker monitoring.
- [ ] CI deployment to staging, manual approval to production and rollback runbook.
- [ ] Object storage and CDN plan if media volume or multiple app instances require it.

Acceptance: documented restore test, TLS verification, no public database/Redis ports, successful staging deployment and rollback rehearsal.

## Milestone 5 — Newsroom expansion
- [ ] Journalist assignments and editorial calendar.
- [ ] Newsroom notifications and activity feed.
- [ ] Audience analytics and article performance reports.
- [ ] Multi-image galleries, video embeds and richer media metadata.
- [ ] Scheduled social distribution integration (after approval).
- [ ] Multi-desk and multi-publication support if required.

Acceptance: editors can coordinate assignments and review work; analytics are privacy-aware and access-controlled.

## Delivery rules
1. Work in small, reviewable commits.
2. Keep database migrations explicit and reversible only where safe.
3. Never store secrets in Git.
4. Do not deploy untested schema changes to production.
5. Mark a feature complete only when its automated tests and staging acceptance checks pass.

## Current status
Source changes have begun for Milestone 1. The repository still requires a full CI run and staging validation; the unchecked items above are not claimed as delivered.
