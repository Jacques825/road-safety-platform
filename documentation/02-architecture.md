# 02 · Architecture

Status: **proposed** (2026-12-10). Models marked *Phase 3* do not exist yet; this
document is the plan they will be built from. Change the plan here first, then the code.

## 1. System overview

```mermaid
flowchart LR
    B[Browser / phone] -->|HTTPS| FE[React SPA<br/>Vite build, static files]
    B -->|/api/*  session cookie + CSRF| API[Django + DRF]
    API --> DB[(PostgreSQL 18)]
    API --> MEDIA[Media storage<br/>local disk → object storage]
    API --> MAIL[Email provider]
    API -. Phase 5 .-> PAY[Payment provider<br/>Mobile Money]
    B -->|embedded player| VID[Video host]
```

* **One API, several faces.** Learners, instructors and admins all use the same
  REST API; what each can do is decided by server-side permissions, never by which
  buttons the frontend shows.
* **Same-site deployment.** Production serves the SPA and the API under one domain
  (e.g. `example.rw` and `example.rw/api`), or sibling subdomains. That keeps
  cookies simple and avoids most CORS configuration.

## 2. Key decisions

Each decision lists the alternative we rejected, so it can be revisited knowingly.

| # | Decision | Why | Rejected alternative |
|---|---|---|---|
| D1 | **Session cookie auth** (HttpOnly) + Django CSRF | JavaScript can't read the session, so an XSS bug can't steal accounts. Built into Django, no extra library. | JWT in `localStorage` (readable by any injected script; needs refresh-token logic) |
| D2 | **Custom `User` model from day one**, email login | Swapping the user model after the first migration is notoriously hard. | Default `User` with username |
| D3 | `role` = permissions (learner / instructor / admin). Beginner vs licensed driver = **learning track** on the profile | A licensed driver has the same permissions as a beginner; only recommendations differ. Mixing them would create fake "roles". | Four permission roles |
| D4 | **One `assessments` app** for practice quizzes and mock exams | Both are "a set of questions answered and marked by the server". One engine, two configurations (timer, pass mark, review timing). | Separate `quizzes` and `examinations` apps duplicating attempt/marking logic |
| D5 | **Translation tables** (`LessonTranslation`, …) with a **review status** | Content and its wording are separate concerns; each language can be reviewed independently; missing translations are queryable. | Columns `title_rw`, `title_en`, `title_fr` (schema change per language; no per-language review) |
| D6 | Languages as code choices (`core/languages.py`), not a table | Adding a language always needs code (UI strings, terminology review), so a DB row would be misleading. | `Language` table |
| D7 | **Legal provenance as data**: `LegalSource` + `LegalReference`, and every content item carries a `content_kind` | Lets the UI label "legal requirement" vs "safety advice" vs "practice", show sources, and list everything not yet verified. | Free-text citations inside lesson bodies |
| D8 | **Server-authoritative marking and timing** | Correct answers never reach the browser before submission; exam deadline is `expires_at` on the server, so changing the device clock does nothing. | Client-side scoring |
| D9 | **Videos hosted externally** (store provider + video ID) | Video bandwidth is expensive; dedicated hosts adapt quality to slow mobile connections. | Uploading MP4s to our server |
| D10 | Money stored as **integer RWF** | The Rwandan franc has no subunit in practice; integers avoid rounding bugs. | Float / Decimal with cents |
| D11 | Django admin = **superuser back office only**; instructors and admins get a **React management area** | Django admin is secure and free for raw data fixes; the React area gives a polished, translated, role-aware experience. | Only Django admin (dated UX, hard to translate) |

## 3. Backend apps

| App | Responsibility | Status |
|---|---|---|
| `config` | Settings, root URLs (`urls.py`, `api_urls.py`), WSGI/ASGI | ✅ |
| `core` | Languages, `TimeStampedModel`, translation base model, health check, audit log, permissions, pagination, error format, upload validation, seed command | ✅ |
| `accounts` | User (role, track, language), registration, login, password change/reset, email verification | ✅ |
| `legal` | Legal sources and references, verification tracking, publishing rule | ✅ |
| `courses` | Topics, courses, lessons, lesson media | ✅ |
| `traffic_signs` | Sign categories and signs | ✅ (no real signs yet: needs an authoritative source) |
| `assessments` | Questions, answer options, assessments, attempts, server-side marking and timing | ✅ |
| `progress` | Lesson progress, summary, weak topics, recommendations | ✅ |
| `subscriptions` | Plans, subscriptions, entitlement (`has_premium_access`), expiry command | ✅ |
| `payments` | Payment records, provider registry, checkout | ✅ records / ❌ no provider integrated |
| `staff` | *Package, not an app.* Management API for instructors and admins (`/api/manage/`) | ✅ |

**Change from the original plan:** the separate `LEARNER_PROFILE` table was dropped.
Its only field needed now, `track`, lives on `USER`; licence category and target
exam date can be added later if a feature needs them.

## 4. Data model (entity relationship diagram)

Every table also has `id` (bigint PK), `created_at` and `updated_at` unless shown otherwise.
`*_translation` tables all share the same shape: `language`, the translated text
fields, `review_status` (`draft` → `in_review` → `approved`), `reviewed_by`, `reviewed_at`,
and **unique (parent, language)**.

```mermaid
erDiagram
    USER {
        string email UK "case-insensitive unique"
        string role "learner | instructor | admin"
        string track "beginner | licensed_driver"
        string preferred_language "rw | en | fr"
        datetime email_verified_at
    }

    LEGAL_SOURCE ||--o{ LEGAL_REFERENCE : cites
    LEGAL_SOURCE {
        string title "e.g. law name and number"
        string publisher "e.g. Official Gazette"
        date published_on
        string url
        string status "in_force | repealed | amended | unverified"
    }
    LEGAL_REFERENCE {
        string provision "article / paragraph"
        text excerpt "optional quotation"
        date verified_on
        bigint verified_by FK
    }

    TOPIC ||--o{ LESSON : groups
    TOPIC ||--o{ QUESTION : groups
    COURSE ||--o{ LESSON : contains
    COURSE ||--o{ COURSE_TRANSLATION : "translated as"
    LESSON ||--o{ LESSON_TRANSLATION : "translated as"
    LESSON ||--o{ LESSON_MEDIA : shows
    LESSON }o--o{ LEGAL_REFERENCE : "backed by"
    COURSE {
        string slug UK
        string audience "beginner | licensed_driver | all"
        bool is_premium
        bool is_published
        int position
    }
    LESSON {
        string slug "unique per course"
        string content_kind "legal_requirement | safety_advice | mixed"
        bool is_premium
        bool is_published
        bool needs_review
        int position
        int est_minutes
    }
    LESSON_MEDIA {
        string kind "image | video"
        file image "validated upload"
        string video_provider
        string video_id
        int position
    }

    SIGN_CATEGORY ||--o{ TRAFFIC_SIGN : contains
    TRAFFIC_SIGN ||--o{ TRAFFIC_SIGN_TRANSLATION : "translated as"
    TRAFFIC_SIGN }o--o{ LEGAL_REFERENCE : "backed by"
    TRAFFIC_SIGN {
        string code "official sign code, unique"
        file image "SVG or PNG"
        bool is_premium
        bool needs_review
    }

    QUESTION ||--o{ QUESTION_TRANSLATION : "translated as"
    QUESTION ||--|{ ANSWER_OPTION : offers
    ANSWER_OPTION ||--o{ ANSWER_OPTION_TRANSLATION : "translated as"
    QUESTION }o--o| TRAFFIC_SIGN : "may picture"
    QUESTION }o--o{ LESSON : "practises"
    QUESTION {
        string difficulty "easy | medium | hard"
        string content_kind
        bool is_premium
        bool is_active
        bool needs_review
    }
    ANSWER_OPTION {
        bool is_correct "never sent before submission"
        int position
    }

    ASSESSMENT ||--o{ ATTEMPT : "taken as"
    USER ||--o{ ATTEMPT : takes
    ATTEMPT ||--|{ ATTEMPT_ITEM : contains
    ATTEMPT_ITEM }o--|| QUESTION : asks
    ATTEMPT_ITEM }o--o| ANSWER_OPTION : "selected"
    ASSESSMENT {
        string kind "practice | mock_exam"
        int question_count
        int time_limit_seconds "null = untimed"
        int pass_mark_percent "practice criterion, configurable"
        string feedback_timing "immediate | after_submit"
        bool is_premium
    }
    ATTEMPT {
        string language
        datetime started_at
        datetime expires_at "server deadline"
        datetime submitted_at
        int score
        int max_score
        bool passed
    }
    ATTEMPT_ITEM {
        int position "frozen random order"
        bool is_correct "set when marked"
    }

    USER ||--o{ LESSON_PROGRESS : records
    LESSON ||--o{ LESSON_PROGRESS : "tracked by"
    LESSON_PROGRESS {
        string status "in_progress | completed"
        datetime completed_at
        datetime last_viewed_at
    }

    SUBSCRIPTION_PLAN ||--o{ SUBSCRIPTION : "bought as"
    USER ||--o{ SUBSCRIPTION : holds
    SUBSCRIPTION ||--o{ PAYMENT : "paid by"
    SUBSCRIPTION_PLAN {
        string code UK "free | premium_monthly ..."
        int price_rwf
        int duration_days
        bool is_active
    }
    SUBSCRIPTION {
        string status "pending | active | expired | cancelled"
        datetime starts_at
        datetime ends_at
    }
    PAYMENT {
        string provider
        string provider_reference UK
        int amount_rwf
        string status "initiated | succeeded | failed | refunded"
        json provider_payload "no card data, ever"
    }

    USER ||--o{ AUDIT_LOG : performs
    AUDIT_LOG {
        string action
        string target_type
        string target_id
        json changes
        string ip_address
    }
```

### Important constraints and indexes

* `user`: functional unique index on `lower(email)` ✅ (already migrated).
* `*_translation`: unique (`parent_id`, `language`).
* `lesson`: unique (`course_id`, `slug`); index (`course_id`, `position`).
* `traffic_sign`: unique `code`; index `category_id`.
* `answer_option`: a **partial unique constraint** (`unique (question_id) WHERE is_correct`)
  makes it impossible to store two correct options for one question; "at least one
  correct option" is checked in validation before a question can be activated.
* `attempt`: index (`user_id`, `started_at` desc) for history pages.
* `attempt_item`: unique (`attempt_id`, `position`) and (`attempt_id`, `question_id`).
* `lesson_progress`: unique (`user_id`, `lesson_id`).
* `subscription`: index (`user_id`, `status`, `ends_at`) for the entitlement check.
* `payment`: unique (`provider`, `provider_reference`) so a webhook delivered twice
  can never activate a subscription twice (idempotency).

### Why `ATTEMPT_ITEM` "freezes" questions

When an attempt starts, the server picks random questions and saves them, in order, as
attempt items. Reloading the page shows the same exam, the review screen later shows
exactly what was asked, and editing a question next month does not silently change
old results.

## 5. API conventions

* Base path `/api/`. Resources are plural nouns: `/api/lessons/`, `/api/attempts/{id}/submit/`.
  A `/api/v2/` prefix will be introduced only if a second client (e.g. mobile app) needs
  incompatible changes.
* JSON only; `snake_case` field names; ISO-8601 UTC timestamps.
* The learner's language is sent as `?lang=rw|en|fr` (defaults to the profile language).
  If a translation is missing **or not approved**, the API falls back to English and
  says so (`"language": "en", "fallback": true`) so the UI can show a small notice.
* Errors: `{"detail": "...", "code": "..."}` or DRF's field-error object for forms.
* Pagination: `?page=` with `count`, `next`, `previous`, `results`.
* Premium content requested by a free user → `403` with `code: "premium_required"`,
  which the UI turns into an upgrade prompt rather than an error.

## 6. Freemium enforcement

`is_premium` flags on courses, lessons, signs, questions and assessments. One server-side
function, `has_premium_access(user)`, checks for an active subscription; querysets for
free users exclude premium items. The frontend's lock icons are only a hint. The
server is the gatekeeper.

## 7. Multilingual design

| Layer | Where | How |
|---|---|---|
| Interface text (buttons, menus, errors) | `frontend/src/locales/{rw,en,fr}.json` | Small i18n layer chosen in Phase 2 (evaluate `react-i18next` vs a minimal context) |
| Educational content | `*_translation` tables | Written and **reviewed** per language by instructors |
| Legal terminology | `documentation/glossary.md` (Phase 3) | One agreed term per concept in all three languages, used by writers and reviewers |

Machine translation may be used to produce a **draft**, which stays `draft` until a
fluent reviewer approves it; only `approved` translations are served to learners.

## 8. Legal content policy (enforced by the data model)

1. Each lesson, sign and question has `content_kind`:
   `legal_requirement`, `safety_advice` or `practice`.
2. `legal_requirement` content must link at least one `LegalReference` whose source
   status is `in_force` and whose `verified_on` date is set. Otherwise it is
   `needs_review = True` and **cannot be published**.
3. The UI shows the source title, provision, publication date and last verification date
   on legal content.
4. Rwanda's road traffic legislation (including the law the brief identifies as
   **Law No. 014/2026 of 6 March 2026**) must be checked against the Official Gazette
   before any provision is entered. **Nothing has been verified yet.**

## 9. Security map

| Requirement | Mechanism |
|---|---|
| Password hashing | Django PBKDF2 (default) ✅; Argon2 can be added later |
| Authorization | DRF permission classes per view; deny-by-default setting ✅ |
| SQL injection | Django ORM parameterised queries; no raw SQL with user input |
| XSS | React escapes output; lesson bodies stored as Markdown and rendered with a sanitising renderer (no raw HTML) |
| CSRF | Django CSRF middleware + `SessionAuthentication` ✅ |
| Rate limiting | DRF throttles ✅ globally; stricter scoped throttles on login, register, password reset |
| Uploads | Pillow validation, extension allow-list, size limits ✅ (5 MB), random file names |
| Secrets | Environment variables; `.env` git-ignored ✅ |
| Transport | HSTS, secure cookies, SSL redirect when `DEBUG=false` ✅ |
| Error handling | No stack traces in production; logged to console ✅ |
| Audit | `AuditLog` written for admin/instructor create/update/delete, role changes, refunds |
| Backups | Managed PostgreSQL daily backups + tested restore (Phase 7) |

## 10. Open questions (need research or a decision)

* **Payment provider** (Phase 5): candidates to investigate are MTN Mobile Money and
  Airtel Money direct APIs, and payment aggregators that support Rwanda. Not yet
  researched; no integration is claimed.
* **Official sign set**: which convention and sign codes Rwanda officially uses, and
  where licensed, accurate sign images can be obtained.
* **Theory exam format** used by Rwanda National Police (question count, time, pass mark).
  Mock exam settings stay configurable and labelled "practice criteria" until verified.
* **Hosting** (Phase 7): to be compared on cost, latency from Rwanda, and managed PostgreSQL.
