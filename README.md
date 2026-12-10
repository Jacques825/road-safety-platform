# Road Safety Learning Platform (working title)

A web platform for learning Rwanda's road signs and traffic rules and practising for the
driving theory test, in **Kinyarwanda, English and French**.

> This is an educational tool. It does not issue driving licences and its practice
> examinations are not official government examinations.

## Stack

| Part | Technology |
|---|---|
| Backend | Python 3.15, Django 6.1, Django REST Framework, PostgreSQL 18 |
| Frontend | React 19, Vite 8, Tailwind CSS 4, React Router 8, Lucide icons |

## Repository layout

```
backend/         Django project (config/ = settings, one folder per app, staff/ = management API)
frontend/        React single-page app (src/pages/public, learner, manage)
documentation/   Setup, architecture, UI/UX plan, checklist, API reference, translation review
scripts/         smoke_test.py (end-to-end API check), check_translations.mjs
```

## Quick start (Windows)

Full instructions, including PostgreSQL installation: [documentation/01-environment-setup.md](documentation/01-environment-setup.md).

```powershell
# Backend
cd backend
py -3.15 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env        # then fill in DJANGO_SECRET_KEY and DB_PASSWORD
python manage.py migrate
python manage.py createsuperuser          # your administrator account
python manage.py seed_starter_content     # optional: draft starter lessons and questions
python manage.py runserver

# Frontend (second terminal)
cd frontend
npm install
npm run dev                   # http://localhost:5173
```

## Documentation

1. [Environment setup](documentation/01-environment-setup.md)
2. [Architecture and data model](documentation/02-architecture.md)
3. [UI/UX plan](documentation/03-ui-ux-plan.md)
4. [Implementation checklist](documentation/04-implementation-checklist.md)
5. [API reference](documentation/05-api-reference.md)
6. [Translation and content review](documentation/06-translation-review.md)

## Current status

The learning platform, management area and API work end to end in development.
Not yet done: online payment (no provider is integrated), real road sign images,
verification of legal content by a qualified person, review of the Kinyarwanda and
French text, browser and mobile testing, and deployment. See the checklist.
