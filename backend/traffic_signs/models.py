from django.db import models

from core.models import TimeStampedModel, TranslationModel
from core.uploads import IMAGE_VALIDATORS, RandomName


class SignCategory(TimeStampedModel):
    slug = models.SlugField(unique=True)
    position = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["position", "slug"]
        verbose_name_plural = "sign categories"

    def __str__(self):
        return self.slug


class SignCategoryTranslation(TranslationModel):
    parent = models.ForeignKey(SignCategory, on_delete=models.CASCADE, related_name="translations")
    name = models.CharField(max_length=150)
    description = models.TextField(blank=True)


class TrafficSign(TimeStampedModel):
    """
    A road sign. The image must be an accurate reproduction of the official
    sign, and the meaning must come from an official source: such signs stay
    `needs_review` until an expert has checked them.
    """

    category = models.ForeignKey(SignCategory, on_delete=models.PROTECT, related_name="signs")
    code = models.CharField(max_length=40, unique=True, help_text="Official sign code / number")
    image = models.ImageField(upload_to=RandomName("signs"), blank=True, validators=IMAGE_VALIDATORS)
    is_premium = models.BooleanField(default=False)
    is_published = models.BooleanField(default=False)
    needs_review = models.BooleanField(default=True)
    position = models.PositiveIntegerField(default=0)
    legal_references = models.ManyToManyField("legal.LegalReference", blank=True, related_name="signs")

    class Meta:
        ordering = ["category", "position", "code"]

    def __str__(self):
        return self.code


class TrafficSignTranslation(TranslationModel):
    parent = models.ForeignKey(TrafficSign, on_delete=models.CASCADE, related_name="translations")
    name = models.CharField(max_length=200)
    meaning = models.TextField(help_text="What the sign means")
    driver_action = models.TextField(help_text="What a driver must or should do")
    notes = models.TextField(blank=True)
