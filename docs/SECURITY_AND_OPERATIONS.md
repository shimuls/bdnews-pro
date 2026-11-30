# Security and operational readiness

## 1. Security posture
The scaffold includes password hashing with Argon2 and JWT bearer authentication. These are foundations, not a complete security program. No independent security review has been performed.

## 2. Mandatory pre-launch controls

### Secrets and configuration
- Replace all example database passwords, JWT secrets and bootstrap secrets.
- Store production secrets outside Git and restrict file permissions.
- Rotate secrets after suspected exposure and document rotation.
- Verify .env is ignored by Git and absent from deployment artifacts.

### Network and transport
- Terminate HTTPS at a maintained reverse proxy.
- Expose only necessary public ports (normally 80/443).
- Keep database and Redis private to the Docker network.
- Restrict administrative endpoints where feasible.
- Configure trusted proxy headers carefully.

### Authentication and authorization
- Add login rate limiting and brute-force protections.
- Add short-lived access tokens plus refresh-token rotation or server-side sessions.
- Provide logout/session revocation and account disable behavior.
- Add MFA for administrators and editors.
- Replace coarse role strings with explicit permissions and enforce them consistently.
- Review every endpoint for ownership and role bypasses.
- Disable the bootstrap-admin route after initial setup.

### Application and content
- Validate and sanitize rich text/HTML to prevent stored XSS.
- Validate media type, file size, image dimensions and file content; scan uploads.
- Prevent unsafe URL fetches and path traversal in future media processing.
- Add CSRF protection if cookie-based authentication is introduced.
- Add security headers and a restrictive Content Security Policy.
- Avoid leaking internal exception messages or secrets in logs.

### Data protection
- Encrypt backups and restrict access.
- Define retention for logs, article views and reader identifiers.
- Keep audit records append-only for ordinary application users.
- Test restore procedures.
- Define access and deletion processes for personal data collected.

## 3. Operational controls
Recommended minimum:
- Health checks for web and API services.
- Centralized logs with request IDs and retention policy.
- CPU, memory, disk, database connection and error-rate monitoring.
- Uptime checks from outside the VPS.
- Alerts for service failure, disk pressure and backup failure.
- Dependency and container image update process.
- Documented incident response contacts and escalation steps.
- Staging environment and rollback procedure.

## 4. Release checklist

### Before each release
- [ ] Review code changes and dependency updates.
- [ ] Run backend tests and frontend build.
- [ ] Run database migration tests on a copy of staging data.
- [ ] Verify no secrets or private data entered repository.
- [ ] Confirm backup completed.
- [ ] Prepare rollback instructions.

### Before public launch
- [ ] Align ORM models and SQL design; establish Alembic migrations.
- [ ] Add automated tests for auth, role boundaries and editorial transitions.
- [ ] Disable bootstrap route after administrator creation.
- [ ] Add rate limiting, MFA and session revocation.
- [ ] Configure HTTPS, firewall and security headers.
- [ ] Add media storage, upload validation and backups.
- [ ] Connect frontend to API and remove placeholder news.
- [ ] Add missing brand assets and licensed editorial images.
- [ ] Verify accessibility, SEO, performance and mobile behavior.
- [ ] Conduct security review and restore drill.

## 5. Known risks in the current scaffold
- ORM and SQL schema use inconsistent key types and table definitions.
- create_all at application startup is not a migration strategy.
- JWT has no revocation or refresh-token mechanism.
- Role model is a single role string and has limited granularity.
- No rate limiting, MFA, security headers or centralized audit monitoring.
- No media upload pipeline.
- Homepage displays static sample content, not live news database.
- Redis is provisioned but unused.
- No automated tests or CI workflow are currently included.

Treat this repository as development software until these controls are implemented and verified.
