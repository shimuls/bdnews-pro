# Demo data

The demo seeder creates 10 Bangla categories and 12 clearly labelled sample articles.
All sample article headlines start with `[ডেমো]`; article bodies explicitly say
they are not real news. Cover images use local Unsplash demo photos under
`public/images/demo/`. The script is additive for categories/articles; for
existing `demo-*` articles it may refresh `body_json.cover_image` only.

## Run locally

1. Start PostgreSQL and apply the database migrations:
   `cd backend && alembic upgrade head`
2. Set `BDNEWS_ALLOW_DEMO_SEED=true` and `DEMO_AUTHOR_EMAIL` to an existing,
   active `super_admin` or `admin` email in the target database.
3. From the `backend` directory run:
   `python -m scripts.seed_demo`

Do not run this against production unless you intentionally want the sample stories
visible publicly. It does not create demo login accounts or set passwords.
