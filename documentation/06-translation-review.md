# 06 · Translation and content review

Nothing in Kinyarwanda or French on this platform has yet been checked by a fluent
speaker. This page lists what needs review and how.

## 1. Interface text (buttons, menus, messages)

Files: `frontend/src/i18n/locales/`

| File | State | Notes |
|---|---|---|
| `en.js` | Reference text | Source of truth. Any key missing elsewhere falls back to English. |
| `fr.js` | **Draft, complete** | Every key translated. Needs a fluent French reviewer. |
| `rw.js` | **Draft, partial** | All learner-facing screens drafted. The staff management area (`manage.*` except menu names, roles and statuses) and the long terms/privacy placeholder texts still fall back to English. Kinyarwanda is the default language, so this file has the highest review priority. |

How to review:

1. Open `rw.js` (or `fr.js`) next to `en.js`. Keys are in the same order.
2. Correct the text on the right of each `key: 'text'`. Do **not** change the keys.
3. Keep placeholders such as `{name}`, `{n}` and `{date}` exactly as they are.
4. In values containing `|`, each `|` separates list items or paragraphs. Keep the same number of `|`.
5. Check the result in the browser by switching the language in the header.

A check script verifies keys and placeholders. Run it from the `frontend` folder:

```powershell
node ..\scripts\check_translations.mjs .
```

## 2. Educational content (lessons, signs, questions)

This content is stored in the database, one translation per language. Each translation
has a review status:

| Status | Meaning | Shown to learners? |
|---|---|---|
| `draft` | Written, not yet checked | No (only in development) |
| `in_review` | Ready for a reviewer | No (only in development) |
| `approved` | Checked by a fluent reviewer | **Yes** |

Reviewers use the management area (`/manage`): open an item, select the language tab,
correct the text, set the status to **Approved** and save. The reviewer and date are
recorded automatically.

The starter content from `python manage.py seed_starter_content` is English
safety advice only, marked `in_review` and `needs_review`. Its Kinyarwanda and French
topic and category names are drafts.

## 3. Legal content (stricter rule)

A lesson, sign or question marked **Legal requirement** can only be published when it
links to a legal provision that:

1. belongs to a legal source whose status is *in force* or *amended*, and
2. has a **verified on** date, set by a person who read the provision in the official
   text (Official Gazette).

The seeded source *Law N° 014/2026 of 06/03/2026* is recorded as **unverified**: its
publication in the Official Gazette n° Special of 10/03/2026 was found online, but its
provisions have not been read and checked by a qualified person. Until that is done,
no legal requirement can be published, and the platform will not state fines, speed
limits or exam rules.

## 4. Who should review

* Kinyarwanda and French: fluent speakers, ideally with driving-instruction experience
  so they use the terms learners will hear at driving schools and in the exam.
* Legal provisions: someone qualified to read Rwandan legislation (a lawyer, or a
  driving-school professional working from the official gazette text).
* Road sign images and meanings: only from an authoritative Rwandan source, with the
  right to reuse the images.
