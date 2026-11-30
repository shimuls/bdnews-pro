# API reference

Base path: /api/v1  
Interactive API documentation in development: /docs  
Health check: GET /health

All request and response bodies use JSON unless noted. Protected routes require Authorization: Bearer <access_token>.

## 1. Authentication

### POST /auth/bootstrap-admin
Creates the first administrator when the configured bootstrap secret matches and the email does not already exist.

Request:
~~~json
{
  "bootstrap_secret": "configured-secret",
  "full_name": "Portal Administrator",
  "email": "admin@example.com",
  "password": "Use-a-long-unique-password"
}
~~~

Response: UserOut with id, full_name, email, role and is_active.

Operational note: this is not a complete invitation or user-management workflow. Restrict access where possible and disable/remove bootstrap after initial setup.

### POST /auth/login
Request:
~~~json
{"email":"admin@example.com","password":"your-password"}
~~~
Response:
~~~json
{"access_token":"<jwt>","token_type":"bearer"}
~~~

### GET /auth/me
Requires bearer token. Returns the authenticated user profile.

## 2. Categories

### GET /categories
Returns active categories ordered by display order and name. Public endpoint.

### POST /categories
Admin or super-admin role required.

Request:
~~~json
{
  "name_bn": "বাংলাদেশ",
  "slug": "bangladesh",
  "parent_id": null,
  "display_order": 1
}
~~~

Response: category fields plus generated id and is_active.

## 3. Public articles

### GET /public/articles
Returns published articles ordered by publication date descending.

Query parameters:
- category_id: optional integer
- q: optional headline search, maximum 150 characters
- limit: 1–100, default 20
- offset: non-negative, default 0

Example: GET /api/v1/public/articles?category_id=2&limit=10&offset=0

### GET /public/articles/{slug}
Returns one published article matching the slug. Returns 404 when no published article is found.

## 4. Newsroom / CMS articles

All CMS article routes require authentication. A journalist/reporter sees only their own articles in the listing and may edit/submit their own content. Editor-level roles are required for review and publish actions.

### GET /cms/articles
Optional query parameter: status_filter, one of the article status values below.

### POST /cms/articles
Creates a draft article owned by the current user.

Request:
~~~json
{
  "headline_bn": "নতুন প্রতিবেদনের শিরোনাম",
  "slug": "new-report-slug",
  "summary_bn": "প্রতিবেদনের সংক্ষিপ্তসার এখানে লিখুন।",
  "body_json": {"blocks":[{"type":"paragraph","text":"প্রতিবেদনের মূল লেখা"}]},
  "category_id": 1,
  "is_featured": false,
  "is_breaking": false,
  "seo_title_bn": null,
  "seo_description_bn": null
}
~~~

### PATCH /cms/articles/{article_id}
Updates supplied fields. Reporters may update their own articles. Published article edits are restricted to editor roles.

### POST /cms/articles/{article_id}/submit
Submits a draft or returned article for editorial review.

### POST /cms/articles/{article_id}/review
Editor roles only. Requires headers:
~~~http
X-Editorial-Decision: approve | return | reject
X-Editorial-Note: optional editorial note
~~~
Allowed source states: submitted or in_review. Resulting states: approved, returned or rejected.

### POST /cms/articles/{article_id}/publish
Editor roles only. The article must be approved. Sets status to published and records publication time.

## 5. Article statuses

| Status | Meaning |
|---|---|
| draft | Work in progress |
| submitted | Sent to editorial review |
| in_review | Review in progress; accepted as a review source state |
| returned | Sent back to reporter |
| rejected | Not approved for publication |
| approved | Approved and ready to publish |
| scheduled | Reserved status; scheduler not implemented |
| published | Visible on public endpoints |
| archived | Reserved status; archive workflow not implemented |

## 6. Error handling
- 400: invalid editorial decision or request state.
- 401: missing/invalid authentication or login failure.
- 403: insufficient role or invalid bootstrap secret.
- 404: article not found.
- 409: duplicate slug/email or invalid workflow transition.
- 422: FastAPI/Pydantic request validation failure.

Error response shape may vary between FastAPI validation errors and application-raised HTTP exceptions.

## 7. Current API limitations
- No refresh-token or logout/revocation endpoint.
- No pagination metadata envelope or cursor pagination.
- No dedicated article revision endpoints.
- No media upload endpoints.
- No category update/delete endpoints.
- No user/role administration endpoints.
- No API rate limiting.
- No public article view-count endpoint.
- No automated scheduled publishing.
- No automated API contract tests yet.
