from django.conf import settings
from django.db import models

from .languages import Language


class TimeStampedModel(models.Model):
    """Abstract base: gives every model created_at / updated_at columns."""

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class ReviewStatus(models.TextChoices):
    """Lifecycle of a translation. Only APPROVED text is shown to learners
    (unless CONTENT_SHOW_UNREVIEWED is switched on for development)."""

    DRAFT = "draft", "Draft"
    IN_REVIEW = "in_review", "In review"
    APPROVED = "approved", "Approved"


class ContentKind(models.TextChoices):
    """What kind of claim a piece of content makes. The UI labels each kind
    differently so learners can tell the law apart from good advice."""

    LEGAL_REQUIREMENT = "legal_requirement", "Legal requirement"
    SAFETY_ADVICE = "safety_advice", "Safety advice"
    PRACTICE = "practice", "Practice"


class TranslationModel(TimeStampedModel):
    """
    Abstract base for every *Translation table.

    Concrete subclasses add a `parent` foreign key (related_name
    "translations") and their own text fields. One row per language,
    guaranteed by the unique constraint below.
    """

    language = models.CharField(max_length=2, choices=Language.choices)
    review_status = models.CharField(
        max_length=12, choices=ReviewStatus.choices, default=ReviewStatus.DRAFT, db_index=True
    )
    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="+"
    )
    reviewed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        abstract = True
        constraints = [
            models.UniqueConstraint(
                fields=["parent", "language"], name="%(app_label)s_%(class)s_one_per_language"
            ),
        ]

    def __str__(self):
        return f"{self.parent} [{self.language}]"


class AuditLog(models.Model):
    """Append-only record of important administrative actions."""

    class Action(models.TextChoices):
        CREATE = "create", "Create"
        UPDATE = "update", "Update"
        DELETE = "delete", "Delete"
        ROLE_CHANGE = "role_change", "Role change"
        SUBSCRIPTION_GRANT = "subscription_grant", "Subscription granted"
        PAYMENT_RECORDED = "payment_recorded", "Payment recorded"

    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL, related_name="audit_entries"
    )
    action = models.CharField(max_length=30, choices=Action.choices)
    target_type = models.CharField(max_length=100)
    target_id = models.CharField(max_length=64, blank=True)
    target_repr = models.CharField(max_length=255, blank=True)
    changes = models.JSONField(default=dict, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["target_type", "target_id"])]

    def __str__(self):
        return f"{self.created_at:%Y-%m-%d %H:%M} {self.actor} {self.action} {self.target_type}#{self.target_id}"
