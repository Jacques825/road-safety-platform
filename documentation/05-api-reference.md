# 05 · API reference

All endpoints are under `/api/`. In development the React app calls them through the
Vite proxy (`http://localhost:5173/api/...`), so the browser sees a single origin.

## Conventions

| Topic | Rule |
|---|---|
| Format | JSON in and out. Image uploads use `multipart/form-data`. |
| Authentication | Django session cookie (HttpOnly). No tokens are stored in the browser. |
| CSRF | Call `GET /api/auth/csrf/` once; then send the `csrftoken` cookie value in the `X-CSRFToken` header on every `POST/PUT/PATCH/DELETE`. |
| Language | `?lang=rw\|en\|fr` on any content request. Missing translations fall back (en → rw → fr) and the response sets `is_fallback_language: true`. |
| Pagination | Lists return `{count, next, previous, results}`. `?page=N`, `?page_size=N` (max 100). |
| Errors | `{"detail": "...", "code": "..."}` or field errors `{"field": ["message"]}`. The `code` is stable; the frontend translates it. |
| Rate limits | Auth endpoints: 10 requests/minute per client (`429`, code `throttled`). |

### Error codes the frontend handles

| Code | HTTP | Meaning |
|---|---|---|
| `invalid_credentials` | 400 | Wrong email or password |
| `invalid_link` | 400 | Password-reset or verification link invalid/expired |
| `premium_required` | 403 | Content or feature needs Premium |
| `daily_limit` | 403 | Free plan daily practice limit reached |
| `not_enough_questions` | 409 | Not enough published questions for the requested quiz |
| `attempt_closed` | 409 | Attempt already submitted or past its deadline |
| `payments_unavailable` | 503 | No payment provider is integrated yet |
| `in_use` | 409 | Item is referenced elsewhere and cannot be deleted |

## Health and accounts

| Method | Path | Who | Body / notes |
|---|---|---|---|
| GET | `/health/` | anyone | `{status, database}`; `503` if the database is down |
| GET | `/auth/csrf/` | anyone | Sets the CSRF cookie |
| POST | `/auth/register/` | anyone | `email, password, first_name, last_name?, track (beginner\|licensed_driver), preferred_language, accept_terms (must be true)`. Signs the user in and sends a verification email. Records `terms_accepted_at`. |
| POST | `/auth/login/` | anyone | `email, password` |
| POST | `/auth/logout/` | signed in | `204` |
| GET / PATCH | `/auth/me/` | signed in | Profile: `first_name, last_name, track, preferred_language` are editable. Includes `is_premium`, `premium_until`, `email_verified`. |
| POST | `/auth/password/change/` | signed in | `current_password, new_password` |
| POST | `/auth/password/reset/` | anyone | `email`. Always `200` (does not reveal whether the account exists). |
| POST | `/auth/password/reset/confirm/` | anyone | `uid, token, new_password` |
| POST | `/auth/email/verify/` | anyone | `uid, token` |
| POST | `/auth/email/verify/resend/` | signed in | |

## Learning content

Only published items with an approved translation are returned (in development,
`CONTENT_SHOW_UNREVIEWED=true` also shows drafts, flagged with their `review_status`).

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/topics/` | anyone | |
| GET | `/courses/` | anyone | With the learner's completed counts when signed in |
| GET | `/courses/{slug}/` | anyone | Course with its lesson list |
| GET | `/courses/{course}/lessons/{lesson}/` | signed in | Full lesson, sources, previous/next. Premium lessons → `403 premium_required`. |
| POST | `/courses/{course}/lessons/{lesson}/progress/` | signed in | `{"action": "view" \| "complete"}` |
| GET | `/sign-categories/` | anyone | |
| GET | `/signs/?category=&search=` | anyone | |
| GET | `/signs/{code}/` | anyone | Sign with meaning, action, sources, previous/next |

## Quizzes, mock exams and attempts

The server owns marking and timing. Questions are frozen into the attempt when it
starts. The correct answer is never sent before the learner answers (practice with
immediate feedback) or before the attempt is submitted.

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/assessments/` | anyone | Ready-made quizzes and mock exams, with the learner's best score |
| GET | `/attempts/` | signed in | The learner's own attempts (paginated) |
| POST | `/attempts/` | signed in | Either `{"assessment": "<slug>"}` or a custom quiz `{"topic"?, "difficulty"?, "question_count"}`. Free plan: max 10 questions, 5 attempts/day. Always starts a new attempt. |
| GET | `/attempts/{id}/` | owner | Includes `expires_at` and `server_time` for the countdown |
| POST | `/attempts/{id}/answer/` | owner | `{"position": n, "option": id}`; practice returns the feedback |
| POST | `/attempts/{id}/flag/` | owner | `{"position": n, "flagged": true}` |
| POST | `/attempts/{id}/submit/` | owner | Marks the attempt; answers after `expires_at` + 30 s grace are ignored |

## Progress, plans and payments

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/progress/summary/` | signed in | Lessons, practice, exams, weak topics, recommendations, recent activity. `topic_breakdown` and `score_trend` are Premium (`analytics_locked`). |
| GET | `/plans/` | anyone | Active plans with prices in RWF |
| GET | `/subscription/` | signed in | Current subscription and payment history |
| POST | `/payments/checkout/` | signed in | **Currently always `503 payments_unavailable`**: no provider integrated |

## Management API (`/manage/`)

Instructor: content endpoints. Administrator: everything. Every write is recorded in
the audit log. List endpoints accept `?search=`, the filters shown, and pagination.

| Path | Who | Notes |
|---|---|---|
| `overview/` | instructor | Counts per content type, translation review status, unverified legal sources |
| `topics/`, `courses/`, `lessons/`, `lesson-media/` | instructor | CRUD with nested `translations: [{language, review_status, ...fields}]` |
| `sign-categories/`, `signs/` | instructor | CRUD; `signs/?category=` |
| `questions/` | instructor | CRUD with nested `options: [{id?, is_correct, position, translations}]`; exactly one correct option; options locked once the question has been used |
| `assessments/` | instructor | CRUD |
| `legal-sources/`, `legal-references/` | instructor | CRUD; `verified_on` sets `verified_by` to the current user |
| `{courses,lessons,signs,questions}/{id}/image/` | instructor | `POST` multipart `image` (PNG/JPG/WebP, ≤ 2 MB), `DELETE` to remove |
| `users/` | admin | List/update; no delete; cannot demote yourself; `?role=` |
| `user-lookup/?search=` | admin | Small result list for pickers |
| `plans/` | admin | CRUD |
| `subscriptions/` | admin | List; `POST subscriptions/grant/ {user, plan, note}`; `POST subscriptions/{id}/cancel/` |
| `payments/` | admin | List; `POST payments/record-manual/ {user, plan, amount_rwf, reference, payer_phone?, note?}` (phone stored masked) |
| `audit-log/` | admin | Read-only; `?action=` |
| `stats/` | admin | Users, activity, learning and revenue figures |

## Running the end-to-end smoke test

With both development servers running:

```powershell
cd backend
.\.venv\Scripts\python.exe ..\scripts\smoke_test.py .env
```

It registers a throwaway learner (`smoke-…@example.com`), walks through lessons, a
practice quiz, progress and checkout, then signs in as the development admin from
`.env` and exercises the management API. Delete the smoke accounts afterwards:

```powershell
.\.venv\Scripts\python.exe manage.py shell -c "from accounts.models import User; User.objects.filter(email__startswith='smoke-', email__endswith='@example.com').delete()"
```
