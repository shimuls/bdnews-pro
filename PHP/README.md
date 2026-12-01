# bdnews.pro on shared hosting

This folder is a Namecheap-style demo of the news portal. Shared hosting can run PHP, MySQL and Apache. It cannot run the repository's Next.js server, FastAPI process, PostgreSQL or Redis, so this copy uses:

- PHP 8.2 API and newsroom workflow
- MySQL 8 (MariaDB 10.6 on Namecheap is fine)
- React (Vite) built into static files that Apache serves
- Docker Compose for local development only

The reader homepage, article pages and newsroom CMS follow the current portal: Bangla layout, categories, featured and breaking stories, draft → submit → review → approve → publish or schedule, users, categories, revisions and image upload. Scheduled stories are published by `bin/publish_due.php` and also when a public page asks for news, so a missed cron run still catches up.

## Local development

Docker Desktop is required. From this folder:

```bash
docker compose up --build
```

- Reader and newsroom UI: http://localhost:5173
- PHP site and API: http://localhost:8080
- MySQL on this machine only: `127.0.0.1:3307` (database `bdnews`, user `bdnews`)

The Compose file includes local-only password fallbacks. Copy `.env.example` to `.env` before using a shared computer. Do not reuse those values on Namecheap.

Local demo accounts (change them before a public upload):

| Role | Email | Password |
|---|---|---|
| Administrator | admin@bdnews.pro | Demo-Admin-Pass-1 |
| Editor | editor@bdnews.pro | Demo-Editor-Pass-1 |
| Reporter | reporter@bdnews.pro | Demo-Reporter-Pass-1 |

The login screen shows these only while `DEMO_HINT=true`. The reporter account owns one draft and one story already submitted for review. Sign in as the editor to approve and publish it.

Logos and sample photos come from the main project's `public/images` directory, mounted into the PHP container.

Build the static site into `public/` when you want Apache itself to serve the React app:

```bash
docker compose run --rm web npm run build
```

After that, http://localhost:8080 serves the same interface.

## Namecheap upload

1. In cPanel, create a MySQL database and user. Note the host (usually `localhost`), database name, username and password.
2. On your computer, build the frontend (`docker compose run --rm web npm run build`) and copy `../public/images` into `public/images`.
3. Copy `config/config.example.php` to `config/config.local.php`. Fill in the database account and a long random `jwt_secret`. Set `install_token` to a one-time random string. Leave `demo_hint` false. Set `demo_seed` true only for this sample newsroom.
4. Upload the project to the home directory, for example `/home/USER/bdnews`, keeping `app`, `bin`, `config` and `database` outside the site root.
5. Point the domain or a subdomain document root at `bdnews/public`. On the main domain, copy the contents of `public/` into `public_html` and leave the rest in `/home/USER/bdnews`. The API looks in both places.
6. In cPanel → Terminal, or an SSH session, run `php /home/USER/bdnews/bin/install.php`. Without SSH, call `POST /api/v1/install` with JSON `{"token":"your-install-token"}` once, then remove the token from `config.local.php`.
7. Open the site, sign in, and replace the demo passwords. A new hash can be made with `php -r "echo password_hash('a-long-unique-password', PASSWORD_DEFAULT);"` and saved with `UPDATE users SET password_hash='...' WHERE email='admin@bdnews.pro';`.
8. Add a cron job every minute: `php /home/USER/bdnews/bin/publish_due.php`.

`app/`, `bin/`, `config/` and `database/` include deny rules so they are not served if they are uploaded under the document root by mistake. Prefer keeping them outside `public_html`.

Uploads land in `public/uploads`. Back that folder up with the MySQL database. PHP execution in that folder is denied.

## What stays on the VPS stack

The Python API, PostgreSQL, Redis, Celery and Next.js server rendering are unchanged in the rest of the repository. This PHP app is the shared-hosting demo, not a replacement for the VPS deployment.
