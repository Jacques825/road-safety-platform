from django.conf import settings
from django.db import models

from core.models import TimeStampedModel


class LegalSource(TimeStampedModel):
    """
    An official document, e.g. a law published in the Official Gazette.

    `status` starts as UNVERIFIED. Only someone who has checked the official
    publication should change it, and record the date in last_checked_on.
    """

    class Status(models.TextChoices):
        UNVERIFIED = "unverified", "Not yet verified"
        IN_FORCE = "in_force", "In force"
        AMENDED = "amended", "In force, amended"
        REPEALED = "repealed", "Repealed"

    title = models.CharField(max_length=300)
    reference_number = models.CharField(max_length=120, blank=True, help_text="e.g. the law's number")
    publisher = models.CharField(max_length=200, blank=True, help_text="e.g. Official Gazette of Rwanda")
    gazette_reference = models.CharField(max_length=200, blank=True, help_text="Gazette issue and date")
    published_on = models.DateField(null=True, blank=True)
    url = models.URLField(blank=True)
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.UNVERIFIED, db_index=True)
    last_checked_on = models.DateField(null=True, blank=True)
    notes = models.TextField(blank=True)

    class Meta:
        ordering = ["-published_on", "title"]

    def __str__(self):
        return self.reference_number or self.title

    @property
    def is_current(self):
        return self.status in (self.Status.IN_FORCE, self.Status.AMENDED)


class LegalReference(TimeStampedModel):
    """A specific provision (article, paragraph) of a legal source."""

    source = models.ForeignKey(LegalSource, on_delete=models.PROTECT, related_name="references")
    provision = models.CharField(max_length=200, help_text="e.g. Article 12, paragraph 2")
    summary = models.TextField(blank=True, help_text="Plain-language note for reviewers")
    verified_on = models.DateField(null=True, blank=True)
    verified_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="+"
    )

    class Meta:
        ordering = ["source", "provision"]
        constraints = [
            models.UniqueConstraint(fields=["source", "provision"], name="legal_reference_unique_provision"),
        ]

    def __str__(self):
        return f"{self.source}, {self.provision}"

    @property
    def is_verified(self):
        return self.verified_on is not None and self.source.is_current
