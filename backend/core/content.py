"""What learners are allowed to see."""

from django.conf import settings
from rest_framework.exceptions import PermissionDenied

from .i18n import with_visible_translation


def learner_visible(queryset, *, published_field="is_published"):
    """
    Published, reviewed content with at least one visible translation.
    In development (CONTENT_SHOW_UNREVIEWED) items still marked
    needs_review are shown too, flagged in the response.
    """
    if published_field:
        queryset = queryset.filter(**{published_field: True})
    model_fields = {f.name for f in queryset.model._meta.get_fields()}
    if "needs_review" in model_fields and not settings.CONTENT_SHOW_UNREVIEWED:
        queryset = queryset.filter(needs_review=False)
    return with_visible_translation(queryset)


class PremiumRequired(PermissionDenied):
    default_detail = "This is part of Premium. Upgrade to unlock it."
    default_code = "premium_required"
