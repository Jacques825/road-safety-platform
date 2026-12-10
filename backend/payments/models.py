from django.conf import settings
from django.db import models

from core.models import TimeStampedModel


class Payment(TimeStampedModel):
    """
    A record of money received (or attempted) for a subscription.

    Card numbers and Mobile Money PINs are NEVER stored. The payer's phone
    number is stored masked (e.g. 078****123). provider_payload keeps the
    provider's response for reconciliation.
    """

    class Status(models.TextChoices):
        INITIATED = "initiated", "Initiated"
        PENDING = "pending", "Waiting for payer"
        SUCCEEDED = "succeeded", "Succeeded"
        FAILED = "failed", "Failed"
        REFUNDED = "refunded", "Refunded"

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="payments")
    plan = models.ForeignKey("subscriptions.SubscriptionPlan", on_delete=models.PROTECT, related_name="payments")
    subscription = models.ForeignKey("subscriptions.Subscription", null=True, blank=True,
                                     on_delete=models.SET_NULL, related_name="payments")
    provider = models.CharField(max_length=40, help_text="'manual' for payments recorded by an admin")
    provider_reference = models.CharField(max_length=120)
    amount_rwf = models.PositiveIntegerField()
    currency = models.CharField(max_length=3, default="RWF")
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.INITIATED, db_index=True)
    payer_phone_masked = models.CharField(max_length=20, blank=True)
    provider_payload = models.JSONField(default=dict, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    recorded_by = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL,
                                    related_name="+")
    note = models.TextField(blank=True)

    class Meta:
        ordering = ["-created_at"]
        constraints = [
            # A provider callback delivered twice can never create two payments.
            models.UniqueConstraint(fields=["provider", "provider_reference"], name="payment_unique_provider_ref"),
        ]

    def __str__(self):
        return f"{self.provider}:{self.provider_reference} {self.amount_rwf} RWF ({self.status})"
