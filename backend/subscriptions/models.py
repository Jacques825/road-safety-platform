from django.conf import settings
from django.db import models

from core.models import TimeStampedModel, TranslationModel


class SubscriptionPlan(TimeStampedModel):
    code = models.SlugField(unique=True, help_text="e.g. premium-monthly")
    price_rwf = models.PositiveIntegerField(help_text="Price in Rwandan francs")
    duration_days = models.PositiveIntegerField()
    is_active = models.BooleanField(default=False, help_text="Shown and purchasable")
    position = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["position", "price_rwf"]

    def __str__(self):
        return self.code


class SubscriptionPlanTranslation(TranslationModel):
    parent = models.ForeignKey(SubscriptionPlan, on_delete=models.CASCADE, related_name="translations")
    name = models.CharField(max_length=120)
    description = models.TextField(blank=True)
    features = models.TextField(blank=True, help_text="One feature per line")


class Subscription(TimeStampedModel):
    class Status(models.TextChoices):
        PENDING = "pending", "Awaiting payment"
        ACTIVE = "active", "Active"
        EXPIRED = "expired", "Expired"
        CANCELLED = "cancelled", "Cancelled"

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="subscriptions")
    plan = models.ForeignKey(SubscriptionPlan, on_delete=models.PROTECT, related_name="subscriptions")
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.PENDING)
    starts_at = models.DateTimeField(null=True, blank=True)
    ends_at = models.DateTimeField(null=True, blank=True)
    cancelled_at = models.DateTimeField(null=True, blank=True)
    granted_by = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL,
                                   related_name="+", help_text="Set when an administrator granted it")
    note = models.TextField(blank=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["user", "status", "ends_at"])]

    def __str__(self):
        return f"{self.user} – {self.plan} ({self.status})"
