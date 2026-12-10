"""
Choosing which translation of a piece of content to show.

Rules:
1. Language comes from ?lang=, else the signed-in user's preference,
   else Kinyarwanda.
2. Only APPROVED translations are visible to learners. In development
   CONTENT_SHOW_UNREVIEWED=true also shows drafts, clearly flagged.
3. If the wanted language is missing, fall back in this order:
   English, Kinyarwanda, French, and tell the client it is a fallback.
"""

from django.conf import settings
from django.db.models import Exists, OuterRef

from .languages import DEFAULT_LANGUAGE, Language
from .models import ReviewStatus

FALLBACK_ORDER = [Language.ENGLISH, Language.KINYARWANDA, Language.FRENCH]
LANGUAGE_CODES = {code for code, _ in Language.choices}


def resolve_language(request):
    requested = None
    if request is not None:
        params = getattr(request, "query_params", None) or getattr(request, "GET", {})
        requested = params.get("lang")
    if requested in LANGUAGE_CODES:
        return requested
    user = getattr(request, "user", None)
    if user is not None and user.is_authenticated and user.preferred_language in LANGUAGE_CODES:
        return user.preferred_language
    return DEFAULT_LANGUAGE


def visible_statuses():
    if getattr(settings, "CONTENT_SHOW_UNREVIEWED", False):
        return [ReviewStatus.APPROVED, ReviewStatus.IN_REVIEW, ReviewStatus.DRAFT]
    return [ReviewStatus.APPROVED]


def with_visible_translation(queryset):
    """Keep only objects that have at least one translation a learner may see."""
    translation_model = queryset.model.translations.rel.related_model
    return queryset.filter(
        Exists(
            translation_model.objects.filter(
                parent=OuterRef("pk"), review_status__in=visible_statuses()
            )
        )
    )


def pick_translation(obj, language):
    """
    Return (translation, is_fallback). Uses obj.translations.all(), so
    callers should prefetch_related("translations") to avoid extra queries.
    """
    allowed = visible_statuses()
    by_language = {t.language: t for t in obj.translations.all() if t.review_status in allowed}
    for code in [language, *FALLBACK_ORDER]:
        if code in by_language:
            return by_language[code], code != language
    return None, True


def translated_fields(obj, language, fields):
    """Flatten the chosen translation into a dict for API responses."""
    translation, fallback = pick_translation(obj, language)
    data = {field: getattr(translation, field, "") if translation else "" for field in fields}
    data["language"] = translation.language if translation else language
    data["is_fallback_language"] = fallback
    data["review_status"] = translation.review_status if translation else None
    return data
