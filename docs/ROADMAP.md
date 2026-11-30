# Delivery roadmap and development backlog

This is a proposed implementation sequence based on the current repository. Estimates should be confirmed after technical discovery and design review.

## Phase 0 — Stabilize the foundation
**Goal:** Make the starter reproducible and establish a consistent data model.

Work items:
- Reconcile SQLAlchemy models with SQL schema.
- Decide primary-key strategy and normalize foreign keys.
- Introduce Alembic migrations and remove startup schema creation for production.
- Add automated backend tests and frontend build checks.
- Add CI workflow for lint, type checking, tests and build.
- Add .dockerignore, health checks and non-root container users.
- Document local, staging and production environment profiles.

Exit criteria:
- Fresh database can be created entirely from migrations.
- Tests pass in CI.
- Docker stack starts from documented steps without manual database edits.

## Phase 1 — Core newsroom and public news
**Goal:** Deliver end-to-end publishing workflow.

Work items:
- Build authentication screens and secure token/session handling.
- Build CMS dashboard, article editor and editorial queue.
- Add reporter, editor and administrator user management.
- Add article revision snapshots and editorial status history.
- Add category management UI.
- Connect homepage and category pages to public API.
- Build article detail pages, metadata and canonical URLs.
- Add pagination and API error/loading states.

Exit criteria:
- Reporter can draft and submit.
- Editor can review, return/reject/approve and publish.
- Published stories appear publicly and unpublished stories remain private.
- Role and ownership rules are covered by tests.

## Phase 2 — Media and editorial tools
**Goal:** Support real editorial production.

Work items:
- Add media upload and media library.
- Integrate object storage or protected persistent storage.
- Validate MIME type, file signatures, size and dimensions.
- Generate responsive image variants and thumbnails.
- Add captions, alt text and credits.
- Add tags, related stories and homepage section configuration.
- Add scheduled publishing and background worker.
- Add breaking-news banner management.

Exit criteria:
- Editor can upload, reuse and credit images safely.
- Homepage modules are manageable without code changes.
- Scheduled content publishes reliably and records audit events.

## Phase 3 — Discovery, audience and analytics
**Goal:** Improve reader discovery and audience insight.

Work items:
- Add full-text search with Bangla-aware tokenization strategy.
- Add sitemap, RSS, robots rules and structured data.
- Add privacy-conscious article view tracking.
- Add reader bookmarks and newsletter signup if approved.
- Add analytics dashboards for editorial performance.
- Add cache strategy for high-traffic public pages.
- Add optional push notifications and social publishing integrations.

Exit criteria:
- Search, feeds and SEO endpoints work reliably.
- Editorial team can view meaningful content metrics.
- Performance is measured under representative load.

## Phase 4 — Production hardening and scale
**Goal:** Operate reliably on selected VPS and prepare for growth.

Work items:
- Configure production reverse proxy and TLS.
- Add monitoring, alerting, centralized logs and incident runbooks.
- Automate encrypted backups and test restoration.
- Add rate limiting, MFA, session revocation and security headers.
- Run vulnerability scans and independent security review.
- Conduct load and resilience testing.
- Document rollback and disaster recovery procedures.

Exit criteria:
- Release checklist passes.
- Recovery objectives are agreed and demonstrated.
- Security and performance risks are reviewed and accepted.

## Suggested work breakdown

| ID | Work package | Priority | Dependency |
|---|---|---|---|
| BD-001 | Align database schema and ORM | Critical | None |
| BD-002 | Add Alembic migration baseline | Critical | BD-001 |
| BD-003 | Backend unit and API tests | Critical | BD-001 |
| BD-004 | Authentication/session hardening | Critical | BD-003 |
| BD-005 | Role and permission administration | High | BD-004 |
| BD-006 | CMS dashboard and article editor | High | BD-004 |
| BD-007 | Editorial review queue and history | High | BD-006 |
| BD-008 | Public frontend/API integration | High | BD-001 |
| BD-009 | Article detail, SEO and sitemap | High | BD-008 |
| BD-010 | Media library and upload security | High | BD-001 |
| BD-011 | Homepage content configuration | Medium | BD-010 |
| BD-012 | Scheduled publishing worker | Medium | BD-007 |
| BD-013 | Search and discovery | Medium | BD-008 |
| BD-014 | Monitoring, backups and recovery | Critical | VPS setup |
| BD-015 | Performance and security assessment | Critical | BD-004, BD-010, BD-014 |

## Test strategy
- Unit tests: validation, state transitions, permissions and security helpers.
- API tests: authentication, category operations, public visibility and editorial endpoints.
- Integration tests: PostgreSQL migrations, transaction behavior and concurrent editorial updates.
- Frontend tests: navigation, search, responsive components and error states.
- End-to-end tests: reporter-to-editor-to-published-reader journey.
- Operational tests: container restart, backup restore, rollback and health monitoring.
- Security tests: authorization bypass, brute-force resistance, XSS, upload validation and secret scanning.

## Delivery governance
For each work item, record owner/reviewer, acceptance criteria, API/database impact, test evidence, deployment/rollback impact and documentation updates. Prioritize publishing workflow, data integrity and security before adding reader-facing features.
