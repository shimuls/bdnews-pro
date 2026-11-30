# Database design

## 1. Source-of-truth warning

There are two schema descriptions:
- SQLAlchemy ORM definitions in backend/app/models.py.
- A broader PostgreSQL design draft in database/001_initial_schema.sql.

They are **not aligned**. ORM currently uses integer primary keys for User, Category, Article and AuditLog; the SQL draft uses UUIDs for several entities and includes additional tables. Do not run the SQL draft against a database created by the current ORM application. Before production, choose one canonical schema, reconcile models and SQL, then create Alembic migrations.

## 2. Current ORM entities

### User
| Field | Type / behavior |
|---|---|
| id | Integer primary key |
| full_name | String(200) |
| email | Unique indexed email |
| password_hash | Argon2 hash |
| role | Role string; default journalist |
| is_active | Boolean; default true |
| created_at | Timestamp |

### Category
| Field | Type / behavior |
|---|---|
| id | Integer primary key |
| name_bn | Bangla category name |
| slug | Unique indexed slug |
| parent_id | Optional self-reference |
| is_active | Boolean |
| display_order | Integer |

### Article
| Field | Type / behavior |
|---|---|
| id | Integer primary key |
| headline_bn | Bangla headline |
| slug | Unique indexed slug |
| summary_bn | Summary text |
| body_json | JSON content body |
| category_id | Optional category reference |
| author_id | Required user reference |
| status | ArticleStatus enum |
| is_featured / is_breaking | Boolean flags |
| seo_title_bn / seo_description_bn | Optional SEO fields |
| rejection_note | Optional editorial note |
| scheduled_at / published_at | Optional timestamps |
| created_at / updated_at | Timestamps |

### AuditLog
| Field | Type / behavior |
|---|---|
| id | Integer primary key |
| user_id | Optional user reference |
| action | Action identifier |
| entity_type | Entity name |
| entity_id | Entity integer ID |
| details | JSON metadata |
| created_at | Timestamp |

## 3. SQL design draft inventory
database/001_initial_schema.sql sketches:
- users, roles, permissions, user_roles, role_permissions
- categories, authors, media
- articles, article_revisions
- tags, article_tags, article_media
- breaking_news, homepage_sections
- bookmarks, article_views, audit_logs

It defines indexes for article status/date, category/date and article views. This is a design inventory, not a migration verified against the current application.

## 4. Recommended relationships
- A category may have a parent category.
- A user may author many articles.
- An article belongs to an optional category.
- An article may have many tags and media assets.
- An article should have immutable revisions.
- Editorial actions should reference the acting user and affected article.
- Reader bookmarks should use a stable reader identity or account; avoid unnecessary personal data.

## 5. Recommended canonicalization work
1. Decide whether primary keys will be UUID or integer; keep all foreign-key types consistent.
2. Standardize foreign keys across all tables.
3. Normalize roles and permissions into join tables rather than relying only on free-form role strings.
4. Add unique constraints for slugs and normalized email addresses.
5. Add revision snapshots before allowing published article edits.
6. Add created_at, updated_at, actor and status-transition metadata consistently.
7. Add indexes based on measured query patterns.
8. Create Alembic baseline and forward migrations.
9. Test migration from an empty database and representative previous release.
10. Define retention, backup and privacy rules for views, bookmarks and audit logs.

## 6. Data integrity rules
- Only published articles should be returned by public endpoints.
- Article slug must be unique.
- Article must have an author.
- Publishing requires editorial approval in the current API.
- Audit records should be append-only for normal application users.
- Revision history should be immutable once written.
