# Product definition and requirements

## 1. Product overview
**Product:** bdnews.pro  
**Product type:** Bangla-first digital news portal for Bangladesh  
**Initial delivery:** Custom-developed MVP, intended for VPS hosting  
**Primary interface language:** Bangla  
**CMS strategy:** Custom newsroom CMS backed by a Python API

The portal is intended to publish timely, accurate and accessible news for readers in Bangladesh and Bangladeshi audiences abroad. The current repository is the technical starting point; editorial policies, newsroom staffing, legal review and final brand assets must be supplied and approved by the project owner.

## 2. Product goals
1. Provide a fast, mobile-friendly Bangla news experience.
2. Organize news by editorial categories and surface breaking and featured stories.
3. Establish a controlled newsroom workflow from draft to editorial review and publication.
4. Give editors a secure, auditable way to manage categories and articles.
5. Support a VPS deployment operable by a small technical team.
6. Keep the architecture extensible for search, analytics, media processing and notifications.

## 3. Audience and user groups
- **Readers:** Browse homepage/categories, read published stories, search and discover content. Persistent bookmarks are a future capability.
- **Reporter/journalist:** Create and maintain own drafts, submit stories for review and respond to returned stories.
- **Editor/chief editor:** Review submissions, approve/return/reject stories and publish approved content.
- **Administrator:** Manage users, categories, permissions and configuration. Full administration screens are not implemented.

Current backend role strings include super_admin, admin, chief_editor, editor, journalist and reporter. Fine-grained permissions are not implemented.

## 4. Functional scope

### In the current scaffold
- Bangla homepage layout with navigation, breaking-news strip, lead story, latest list, popular list and category cards.
- Responsive layout for desktop and mobile breakpoints.
- Client-side category selection and search over sample homepage data.
- Save/share UI actions for sample cards (client-side only).
- API health endpoint.
- Bootstrap first administrator, login and current-user endpoint.
- List and create categories.
- List published articles and retrieve a published article by slug.
- Create/update newsroom articles; submit drafts; editor review; publish approved stories.
- Audit log writes for selected editorial actions.

### Not yet implemented
- Frontend-to-API integration and public article detail pages.
- CMS user interface and user/role administration.
- Image upload, media library, image transformation and object storage.
- Article revision history and compare/restore.
- Rich text editor and safe content sanitization.
- Scheduled publishing worker and automatic unpublishing.
- Tag management, homepage section management and real popularity ranking.
- Reader accounts, persistent bookmarks, comments and newsletters.
- Full-text search, SEO sitemap, RSS and structured data.
- Analytics dashboards, push notifications and social publishing.
- Monitoring, automated backups and disaster recovery.

## 5. Editorial workflow
~~~text
Reporter creates draft
       |
       v
     Draft
       |
       v
   Submitted
       |
       v
Editor review
   |      |      |
   v      v      v
Approved Returned Rejected
   |       |
   |       +---- reporter edits and resubmits
   v
 Published
~~~

The API supports these transitions, but does not yet enforce every policy required by a live newsroom (revision snapshots, complete attribution history, two-person controls or scheduled publication).

## 6. Non-functional requirements
These are target requirements, not measured guarantees of the current scaffold.

| Area | Target |
|---|---|
| Language | Bangla-first UI and editorial content |
| Responsive design | Usable on common mobile, tablet and desktop widths |
| Availability | Define VPS monitoring, backup and recovery objectives |
| Performance | Optimize images, cache public content and measure Core Web Vitals |
| Security | HTTPS, secure secrets, least privilege, rate limits and audit trails |
| Accessibility | Semantic HTML, keyboard access, readable contrast and alt text |
| SEO | Human-readable slugs, metadata, sitemap, canonical URLs and structured data |
| Maintainability | Versioned migrations, automated tests, CI and documented releases |

## 7. MVP acceptance criteria
- Reader can load homepage and navigate categories on mobile and desktop.
- Public story pages load from API and show only published articles.
- Authorized reporter can create, edit and submit a story.
- Authorized editor can review and publish an approved story.
- Unauthorized users cannot access editorial operations.
- Data survives container restart and backup restoration has been tested.
- No default secrets remain; HTTPS and security headers are configured.
- Frontend, backend and database have automated smoke tests.
- Brand and editorial media assets are added and verified.
