"""
Django settings for the Road Safety Learning Platform.

Every value that differs between environments (secrets, database
credentials, debug mode, allowed hosts) is read from environment
variables. In development they come from backend/.env (never committed);
in production the hosting platform provides them.

Defaults are chosen to be SAFE: if a variable is missing, the app runs
with debug off and secure cookies rather than the other way round.
"""

import os
from pathlib import Path

from django.core.exceptions import ImproperlyConfigured
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent

# Load backend/.env if it exists. Real environment variables win over the
# file, so production settings can never be overridden by a stray .env.
load_dotenv(BASE_DIR / ".env", override=False)


def env(name, default=None, *, required=False):
    value = os.environ.get(name, default)
    if required and not value:
        raise ImproperlyConfigured(
            f"The environment variable {name} is required. "
            f"Copy backend/.env.example to backend/.env and fill it in."
        )
    return value


def env_bool(name, default=False):
    return env(name, str(default)).strip().lower() in {"1", "true", "yes", "on"}


def env_list(name, default=""):
    return [item.strip() for item in env(name, default).split(",") if item.strip()]


# ---------------------------------------------------------------------------
# Core security
# ---------------------------------------------------------------------------

SECRET_KEY = env("DJANGO_SECRET_KEY", required=True)
DEBUG = env_bool("DJANGO_DEBUG", default=False)
ALLOWED_HOSTS = env_list("DJANGO_ALLOWED_HOSTS", "localhost,127.0.0.1")

# Origins allowed to send unsafe requests (POST/PUT/DELETE) with the CSRF
# cookie, e.g. "https://app.example.rw". In development the Vite dev
# server proxies /api to Django, so requests look same-origin anyway.
CSRF_TRUSTED_ORIGINS = env_list("DJANGO_CSRF_TRUSTED_ORIGINS")

# URL prefix of the Django admin, e.g. "manage-7f3a/". Must end with "/".
ADMIN_URL = env("DJANGO_ADMIN_URL", "admin/")


# ---------------------------------------------------------------------------
# Applications
# ---------------------------------------------------------------------------

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    # Third party
    "rest_framework",
    # Project apps
    "core",
    "accounts",
    "legal",
    "courses",
    "traffic_signs",
    "assessments",
    "progress",
    "subscriptions",
    "payments",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "config.wsgi.application"


# ---------------------------------------------------------------------------
# Database (PostgreSQL)
# ---------------------------------------------------------------------------

DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": env("DB_NAME", "road_safety"),
        "USER": env("DB_USER", "road_safety"),
        "PASSWORD": env("DB_PASSWORD", ""),
        "HOST": env("DB_HOST", "localhost"),
        "PORT": env("DB_PORT", "5432"),
        # Reuse connections for 60s instead of reconnecting on every request,
        # and check they are still alive before reusing them.
        "CONN_MAX_AGE": int(env("DB_CONN_MAX_AGE", "60")),
        "CONN_HEALTH_CHECKS": True,
    }
}


# ---------------------------------------------------------------------------
# Authentication
# ---------------------------------------------------------------------------

# Custom user model (email login, roles). This MUST be set before the first
# migration: changing it later on a live database is very painful.
AUTH_USER_MODEL = "accounts.User"

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator",
     "OPTIONS": {"min_length": 8}},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

# Sessions live in an HttpOnly cookie that JavaScript cannot read, so an
# XSS bug cannot steal a logged-in session. See documentation/02-architecture.md.
SESSION_COOKIE_HTTPONLY = True
SESSION_COOKIE_SAMESITE = "Lax"
SESSION_COOKIE_AGE = 60 * 60 * 24 * 14  # two weeks

# The CSRF cookie must be readable by the React app so it can echo it back
# in the X-CSRFToken header. That is how Django's CSRF protection works.
CSRF_COOKIE_HTTPONLY = False
CSRF_COOKIE_SAMESITE = "Lax"


# ---------------------------------------------------------------------------
# Django REST Framework
# ---------------------------------------------------------------------------

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        # Enforces CSRF on unsafe methods for logged-in users.
        "rest_framework.authentication.SessionAuthentication",
    ],
    # Deny by default: each view must explicitly opt in to public access.
    "DEFAULT_PERMISSION_CLASSES": [
        "rest_framework.permissions.IsAuthenticated",
    ],
    "DEFAULT_RENDERER_CLASSES": [
        "rest_framework.renderers.JSONRenderer",
    ],
    "DEFAULT_PAGINATION_CLASS": "core.pagination.StandardPagination",
    "PAGE_SIZE": 20,
    "EXCEPTION_HANDLER": "core.exceptions.exception_handler",
    # Basic rate limiting. Sensitive endpoints (login, password reset) get
    # stricter scoped throttles when they are built in Phase 3.
    "DEFAULT_THROTTLE_CLASSES": [
        "rest_framework.throttling.AnonRateThrottle",
        "rest_framework.throttling.UserRateThrottle",
    ],
    "DEFAULT_THROTTLE_RATES": {
        "anon": "60/minute",
        "user": "300/minute",
        # Login, registration, password reset: slows down password guessing
        # and email flooding.
        "auth": env("THROTTLE_AUTH_RATE", "10/minute"),
    },
}

if DEBUG:
    # The browsable API is handy while developing, never needed in production.
    REST_FRAMEWORK["DEFAULT_RENDERER_CLASSES"].append(
        "rest_framework.renderers.BrowsableAPIRenderer"
    )


# ---------------------------------------------------------------------------
# Platform behaviour
# ---------------------------------------------------------------------------

# Where the React app lives; used to build links in emails.
FRONTEND_URL = env("FRONTEND_URL", "http://localhost:5173").rstrip("/")

# Show draft (not yet reviewed) translations to learners, flagged as drafts.
# Useful in development; must stay false in production.
CONTENT_SHOW_UNREVIEWED = env_bool("CONTENT_SHOW_UNREVIEWED", default=False)

# Free plan limits (see documentation/02-architecture.md, Freemium).
FREE_PRACTICE_MAX_QUESTIONS = int(env("FREE_PRACTICE_MAX_QUESTIONS", "10"))
FREE_ATTEMPTS_PER_DAY = int(env("FREE_ATTEMPTS_PER_DAY", "5"))

# Online payment provider code (see payments/providers.py). Empty = none
# connected yet: checkout reports "not available" honestly.
PAYMENT_PROVIDER = env("PAYMENT_PROVIDER", "")

# Grace period after an exam's deadline during which a submission is still
# accepted (covers slow mobile networks). Answers made after the deadline
# itself are never accepted.
EXAM_SUBMIT_GRACE_SECONDS = 30


# ---------------------------------------------------------------------------
# Internationalisation
# ---------------------------------------------------------------------------

# The three content languages. Which one a learner sees is decided by the
# app (their profile, defaulting to Kinyarwanda), not by LANGUAGE_CODE.
# LANGUAGE_CODE only affects Django's own built-in messages (admin, form
# errors), and Django ships no Kinyarwanda translations for those.
LANGUAGE_CODE = "en"
LANGUAGES = [
    ("rw", "Ikinyarwanda"),
    ("en", "English"),
    ("fr", "Français"),
]
TIME_ZONE = "Africa/Kigali"
USE_I18N = True
USE_TZ = True  # store UTC in the database, display Kigali time


# ---------------------------------------------------------------------------
# Static and media files
# ---------------------------------------------------------------------------

STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"

MEDIA_URL = "media/"
MEDIA_ROOT = Path(env("DJANGO_MEDIA_ROOT", str(BASE_DIR / "media")))

# Requests larger than this are rejected before reaching our code.
DATA_UPLOAD_MAX_MEMORY_SIZE = 5 * 1024 * 1024   # 5 MB
FILE_UPLOAD_MAX_MEMORY_SIZE = 5 * 1024 * 1024

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"


# ---------------------------------------------------------------------------
# Email
# ---------------------------------------------------------------------------

# Development prints emails to the terminal. A real provider is configured
# for production in Phase 7.
MAILERS = {
    "default": {
        "BACKEND": env("DJANGO_EMAIL_BACKEND", "django.core.mail.backends.console.EmailBackend"),
    },
}
DEFAULT_FROM_EMAIL = env("DJANGO_DEFAULT_FROM_EMAIL", "no-reply@localhost")


# ---------------------------------------------------------------------------
# Production hardening (active whenever DEBUG is off)
# ---------------------------------------------------------------------------

if not DEBUG:
    SECURE_SSL_REDIRECT = env_bool("DJANGO_SECURE_SSL_REDIRECT", default=True)
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    # Start low; raise to 31536000 (one year) once HTTPS is confirmed stable.
    SECURE_HSTS_SECONDS = int(env("DJANGO_HSTS_SECONDS", "3600"))
    SECURE_HSTS_INCLUDE_SUBDOMAINS = True
    SECURE_CONTENT_TYPE_NOSNIFF = True
    SECURE_REFERRER_POLICY = "same-origin"
    X_FRAME_OPTIONS = "DENY"


# ---------------------------------------------------------------------------
# Logging: errors go to the console, where hosting platforms collect them.
# ---------------------------------------------------------------------------

LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "formatters": {
        "simple": {"format": "{asctime} {levelname} {name}: {message}", "style": "{"},
    },
    "handlers": {
        "console": {"class": "logging.StreamHandler", "formatter": "simple"},
    },
    "root": {"handlers": ["console"], "level": env("DJANGO_LOG_LEVEL", "INFO")},
}
