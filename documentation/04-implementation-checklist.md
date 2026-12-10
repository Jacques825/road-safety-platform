# 04 · Implementation checklist

Legend: `[x]` done and tested · `[ ]` pending · `[!]` blocked (reason given) · `[~]` partly done

Last updated: 2026-12-10

**How things were tested:** 49 backend tests on PostgreSQL 18 (`python manage.py test`);
frontend `npm run build` and `npm run lint` (no errors, 7 style warnings);
48-step API smoke test through the Vite proxy (`scripts/smoke_test.py`);
translation key check (`scripts/check_translations.mjs`).
**Not yet tested:** the screens in a real browser (by clicking through them), mobile layouts,
and email delivery to a real mailbox (in development, emails print to the console).

## Phase 1: Project foundation

- [x] Inspect existing folders; verify Python, Node.js, npm, Git; check dependency compatibility
- [x] Project in the VS Code workspace folder `OneDrive\Desktop\road-safety-platform`
- [x] Backend: Python 3.15 venv, pinned `requirements.txt`, env-based secure settings
- [x] Frontend: Vite, React 19, Tailwind 4, React Router 8, Lucide
- [x] PostgreSQL 18 installed; `road_safety` role and database created; migrations applied
- [x] Git repository initialised; `.gitignore` excludes `.env`, `.venv`, `node_modules`, `media`
- [!] **First Git commit**: waiting on your Git name and email (`01-environment-setup.md` §5)
- [ ] Create a GitHub repository and push (private recommended)

## Phase 2: UI/UX design system and screens

- [x] i18n: small built-in context (no library); `rw/en/fr` dictionaries; English fallback
- [x] Primitive components: Button, Card, Badge, Alert, Spinner, Skeleton, EmptyState, ErrorState, form fields, ProgressBar/Ring, Modal, ConfirmDialog, Toast, PageHeader
- [x] Layouts: Public, Learner (sidebar and mobile bottom nav), Exam (no navigation), Manage
- [x] Router with role guards; learner and staff areas code-split (loaded on demand)
- [x] Landing page (no invented testimonials, partners or statistics)
- [x] Auth pages: login, register (with consent), forgot/reset password, email verification
- [x] Learner: dashboard, courses, lesson, sign library/detail (also public), practice, mock exams, exam runner with server-corrected timer, result review, progress, profile, subscription
- [x] Management: overview, courses, lessons, topics, signs and categories, questions with answer options, quizzes/exams, legal sources/provisions, reports, users, plans, subscriptions (grant/cancel), payments (manual record), audit log
- [ ] Click-through test of every screen in a browser
- [ ] Responsive check at 360 / 768 / 1280 px
- [ ] Accessibility check (keyboard only, screen reader labels, colour contrast)

## Phase 3: Backend

- [x] Accounts: registration (records terms consent), login/logout, profile, password change/reset, email verification, auth rate limit
- [x] `core`: audit log, permissions, translation base model, pagination, error codes, upload validation
- [x] `legal`: sources, provisions, verification stamp, "legal content needs a verified in-force provision" rule
- [x] `courses`, `traffic_signs`, `assessments`, `progress`
- [x] Server-side marking and timing; correct answers never sent early (tested)
- [x] Management API (`/api/manage/`) with tests
- [x] Starter content seed command (English safety advice, marked for review)

## Phase 4: Frontend ↔ API integration

- [x] Auth context, session bootstrap, CSRF
- [x] Every screen connected to real endpoints, with loading / empty / error states
- [x] Language switching saved to the profile and sent as `?lang=`

## Phase 5: Advanced features

- [x] Plans, subscriptions, server-side premium checks, expiry command (`expire_subscriptions`)
- [x] Free-plan limits (10 questions per quiz, 5 attempts per day)
- [x] Payment records; admin can record a confirmed manual payment (phone stored masked)
- [x] Learner analytics (weak topics, score trend) and admin reports
- [x] Recommendations from weak topics
- [x] Emails: verification and password reset (rw/en/fr; rw and fr are drafts)
- [!] **Online payment**: no provider integrated. Checkout honestly returns "unavailable". Next: research MTN MoMo / Airtel Money / aggregators for Rwanda, open a sandbox account, integrate and test with webhooks and idempotency
- [ ] Schedule `expire_subscriptions` daily (Windows Task Scheduler now; cron in production)
- [ ] Emails for subscription start and expiry

## Phase 6: Testing

- [x] Backend API tests (49), including permissions and answer-leak tests
- [x] Scripted end-to-end API smoke test
- [ ] Frontend component tests (Vitest + Testing Library)
- [ ] Browser end-to-end tests (Playwright): register → lesson → quiz → exam
- [ ] Security review (OWASP top 10 walk-through, `pip-audit`, `npm audit`)
- [ ] Performance on throttled 3G. Main bundle is 437 kB (138 kB gzipped); consider loading only the active language dictionary

## Phase 7: Deployment

- [ ] Choose hosting (cost, latency to Rwanda, managed PostgreSQL, backups)
- [ ] Production settings, static and media storage, HTTPS, transactional email provider
- [ ] Deploy and smoke-test the live site

## Content (needs human experts, runs alongside the phases)

- [~] Law N° 014/2026 of 06/03/2026: publication in Official Gazette n° Special of 10/03/2026 found online; recorded as **unverified**. Provisions must be read and verified by a qualified person before any legal content is published
- [!] Accurate, properly licensed images of Rwanda's official road signs (none in the platform yet)
- [!] Official theory exam format (mock exam settings are labelled as practice targets until verified)
- [!] Review of Kinyarwanda and French interface text and content (`06-translation-review.md`)
- [ ] Terms of use and privacy policy written and reviewed by a lawyer (pages currently show a draft notice)
- [ ] Remaining courses written and reviewed
