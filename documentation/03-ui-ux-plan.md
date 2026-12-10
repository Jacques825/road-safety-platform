# 03 · UI/UX plan

Status: **plan** (2026-12-10). Screens are designed and built in Phase 2.

## 1. Who we design for

| Person | Situation | What they need from us |
|---|---|---|
| **Beginner learner** | Preparing for the theory test; often on an Android phone with paid mobile data; may be more comfortable in Kinyarwanda | Short lessons, lots of practice, clear "you are ready / not ready yet" signals |
| **Licensed driver** | Already drives; wants to refresh or check new rules | Quick refreshers, "what changed", questions without the beginner hand-holding |
| **Instructor** | Writes and reviews content in one or more languages | Efficient forms, a clear translation and review queue |
| **Administrator** | Runs the platform | Users, content, subscriptions, payments, numbers that matter |

## 2. Design principles

1. **Mobile first, data light.** Design at 360 px wide first. System fonts, SVG icons,
   lazy-loaded images, no autoplay video. Target: first page < 200 KB gzipped.
2. **Kinyarwanda first, never Kinyarwanda only.** Default language rw; switching is
   one tap on every screen and remembered. Layouts tolerate French text running
   ~25 % longer than English.
3. **One main action per screen.** A clear primary button; everything else is secondary.
4. **Plain words.** "Continue lesson", not "Resume learning journey". Explain *why* an
   answer is right, in one or two sentences.
5. **Honest labels.** Legal content shows its source; practice exams say they are
   practice; locked premium items say so before the learner taps them.
6. **Calm interface.** White cards on light-grey background, no gradients, motion only
   to confirm an action (150–200 ms).

## 3. Design tokens (implemented in `frontend/src/index.css`)

| Token | Value | Use |
|---|---|---|
| `primary` | `#15803D` | Primary buttons, links, progress, success |
| `primary-hover` | `#166534` | Hover/pressed |
| `primary-soft` | `#DCFCE7` | Success backgrounds, selected states |
| `ink` | `#0F172A` | Headings and body text |
| `ink-muted` | `#475569` | Secondary text (7.6:1 on white) |
| `surface` | `#F1F5F9` | Page background |
| `border` | `#E2E8F0` | Card and input borders |
| `accent` | `#F59E0B` | Highlights, premium badge, "warning sign" theme. **Text on accent is always `ink`** |
| `danger` / `danger-soft` | `#B91C1C` / `#FEE2E2` | Wrong answers, destructive actions |

**Typography** (system font stack): 14 px small, 16 px body (never smaller for reading),
18/20/24/30/36 px headings, line height 1.5 for body.
**Spacing:** 4 px base grid. **Radius:** 8 px inputs, 12 px buttons, 16 px cards.
**Touch targets:** minimum 44 × 44 px.

Wrong/right feedback never relies on colour alone: always icon + word ("Correct",
"Not quite") as well.

## 4. Component inventory (`frontend/src/components/`)

* **Primitives:** Button (primary / secondary / ghost / danger; sizes; loading state),
  IconButton, Input, Select, Textarea, Checkbox, Radio, FormField (label + hint + error),
  Badge (free / premium / legal / advice / needs-review), Card, Avatar, Tooltip.
* **Feedback:** Alert, Toast, Spinner, Skeleton, EmptyState, ErrorState, ConfirmDialog, Modal.
* **Navigation:** Navbar, LanguageSwitcher, Sidebar, MobileBottomNav, Breadcrumbs, Tabs, Pagination.
* **Learning:** CourseCard, LessonCard, ProgressBar, ProgressRing, SignCard, SignDetail,
  SourceCitation, KeyPoint ("Remember") callout, VideoEmbed (click-to-load to save data).
* **Assessment:** QuestionCard, AnswerOption, QuestionNavigator (grid of numbered
  dots), ExamTimer, ResultSummary, AnswerReview.
* **Data:** StatCard, simple chart (bar for scores over time, ring for completion).
* **Management:** DataTable (sort, filter, paginate), TranslationTabs (rw / en / fr with
  status dots), ReviewStatusPill, ImageUpload.

## 5. Layouts

| Layout | Used by | Structure |
|---|---|---|
| `PublicLayout` | Landing, signs preview, pricing, FAQ, auth | Top navbar + footer |
| `LearnerLayout` | Signed-in learners | Desktop: left sidebar. Mobile: top bar + **bottom navigation** (Home, Learn, Signs, Practice, Profile) |
| `ExamLayout` | Mock exam in progress | Distraction-free: no navigation, timer + progress only, exit asks for confirmation |
| `ManageLayout` | Instructors and admins | Sidebar of management sections, wide tables |

## 6. Page inventory

Legend: **P** public · **L** learner (any signed-in user) · **I** instructor · **A** admin · ★ premium-only content inside.

### Public

| Route | Page | Key content and states |
|---|---|---|
| `/` | Landing | Hero ("Learn Rwanda's road rules in your language"), language switcher, featured modules, why road safety matters, how it works (3 steps), Free vs Premium, FAQ, footer with educational disclaimer. Testimonials section **hidden until real testimonials exist** |
| `/signs` | Sign library preview | Free categories browsable without account; prompt to sign up to track progress |
| `/pricing` | Plans | Free vs Premium comparison; price shown only once decided |
| `/faq`, `/about`, `/terms`, `/privacy` | Information | `/about` states clearly that the platform does not issue licences |
| `/login`, `/register` | Auth | Register asks name, email, password, language, track (beginner / licensed driver) |
| `/forgot-password`, `/reset-password/:uid/:token` | Password reset | Always says "if an account exists we sent an email" (no account enumeration) |
| `/verify-email/:token` | Email verification | Success / expired-link states |

### Learner

| Route | Page | Notes |
|---|---|---|
| `/app` | Dashboard | Greeting, **Continue where you stopped** (single biggest button), progress ring, lessons done / total, recent quiz scores, latest mock exam, 2–3 recommended lessons based on weak topics, plan status. Empty state for new users: "Start with your first lesson" |
| `/app/learn` | Courses | Course cards with progress; filter by track |
| `/app/learn/:course` | Course | Lesson list with done / in-progress / locked ★ |
| `/app/learn/:course/:lesson` | Lesson | Objectives, body, images, click-to-load video, "Remember" callouts, source citation, related questions, **Mark as complete**, next lesson |
| `/app/signs` | Sign library | Category tabs, search, grid; offline-friendly images |
| `/app/signs/:code` | Sign detail | Image, name, category, meaning, what the driver must do, legal reference, language toggle, "Practise this sign" |
| `/app/practice` | Practice hub | Choose topic, difficulty, number of questions; free users see limited pool count |
| `/app/practice/:attemptId` | Practice session | One question at a time, immediate feedback with explanation |
| `/app/exams` | Mock exams | List with instructions, attempts history, ★ advanced exams |
| `/app/exams/:id/start` | Exam instructions | Rules, time, pass criterion labelled **practice criterion**, "not an official exam" notice, Start button |
| `/app/exams/attempt/:attemptId` | Exam in progress (`ExamLayout`) | Timer, question navigator, previous / next, flag for later, submit with confirmation listing unanswered questions; auto-submit at deadline |
| `/app/exams/attempt/:attemptId/result` | Result and review | Score, pass/fail vs practice criterion, per-question review with explanations, weak topics → recommended lessons |
| `/app/progress` | Progress | Completion by course, score trend, topics to improve ★ detailed analytics |
| `/app/profile` | Profile | Name, language, track, password change |
| `/app/subscription` | Subscription | Current plan, renewal date, upgrade, payment history |

### Management (instructor and admin)

| Route | Who | Page |
|---|---|---|
| `/manage` | I, A | Overview: content needing review, missing translations, recent changes |
| `/manage/courses`, `/manage/lessons` | I, A | CRUD with translation tabs and review status |
| `/manage/signs` | I, A | Sign CRUD, image upload, legal references |
| `/manage/questions` | I, A | Question bank CRUD, options, explanations, link to signs and lessons |
| `/manage/assessments` | I, A | Practice and mock exam configurations |
| `/manage/legal-sources` | I, A | Sources, provisions, verification dates |
| `/manage/users` | A | Users, roles, deactivate |
| `/manage/subscriptions`, `/manage/payments` | A | Plans, subscriptions, payment records (read-only for payments) |
| `/manage/reports` | A | Sign-ups, active learners, completion, pass rates, revenue |
| `/manage/audit-log` | A | Who changed what, when |

## 7. States every screen must handle

| State | Pattern | Example copy (en) |
|---|---|---|
| Loading | Skeletons shaped like the content, never a blank page | — |
| Empty | Icon, one sentence, one action | "No quiz results yet. Try a 10-question practice to see where you stand." |
| Error | What happened + what to do + retry | "We couldn't load your lessons. Check your connection and try again." |
| Offline / slow | Keep what's loaded; retry quietly | "You're offline. Your answers are saved and will be sent when you reconnect." (exam) |
| Success | Short toast, auto-dismiss | "Lesson completed. Nice work!" |
| Locked (premium) | Lock badge + what it unlocks | "Part of Premium: 300+ extra questions and full mock exams." |

All copy will be written in English first, then translated and **reviewed** in
Kinyarwanda and French; tone guide and glossary to be agreed with a fluent reviewer.

## 8. Accessibility checklist

* WCAG 2.2 AA contrast (tokens above are checked).
* Every control reachable and usable by keyboard; visible focus ring.
* Images of signs have `alt` text in the active language (the sign's name).
* `<html lang>` updates with the selected language.
* Form errors linked to inputs (`aria-describedby`) and announced.
* Timer announcements at 5 and 1 minutes remaining via a polite live region, not every second.
* Respect `prefers-reduced-motion`.
