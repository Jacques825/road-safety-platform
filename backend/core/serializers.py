"""Shared serializer building blocks for translated content."""

from django.db import transaction
from django.utils import timezone
from rest_framework import serializers

from .models import ReviewStatus

TRANSLATION_META_FIELDS = ("language", "review_status", "reviewed_by", "reviewed_at")


def translation_serializer_for(model, text_fields):
    """Build a ModelSerializer for a *Translation model (used in management APIs)."""

    meta = type(
        "Meta",
        (),
        {
            "model": model,
            "fields": (*TRANSLATION_META_FIELDS, *text_fields),
            "read_only_fields": ("reviewed_by", "reviewed_at"),
        },
    )
    return type(f"{model.__name__}Serializer", (serializers.ModelSerializer,), {"Meta": meta})


class NestedTranslationsMixin:
    """
    Lets a management serializer accept and return
        "translations": [{"language": "rw", "title": "...", "review_status": "draft"}, ...]
    and saves them alongside the parent object in one transaction.

    Approving a translation records who approved it and when.
    """

    def validate_translations(self, value):
        languages = [item["language"] for item in value]
        if len(languages) != len(set(languages)):
            raise serializers.ValidationError("Each language may appear only once.")
        return value

    @transaction.atomic
    def create(self, validated_data):
        translations = validated_data.pop("translations", [])
        instance = super().create(validated_data)
        self._save_translations(instance, translations)
        return instance

    @transaction.atomic
    def update(self, instance, validated_data):
        translations = validated_data.pop("translations", None)
        instance = super().update(instance, validated_data)
        if translations is not None:
            self._save_translations(instance, translations)
        return instance

    def _save_translations(self, instance, translations):
        request = self.context.get("request")
        user = getattr(request, "user", None)
        existing = {t.language: t for t in instance.translations.all()}
        model = instance.translations.model

        for data in translations:
            language = data["language"]
            status = data.get("review_status", ReviewStatus.DRAFT)
            current = existing.get(language)
            fields = {k: v for k, v in data.items() if k != "language"}

            text_changed = current is None or any(
                getattr(current, k) != v for k, v in fields.items() if k != "review_status"
            )
            newly_approved = status == ReviewStatus.APPROVED and (
                current is None or current.review_status != ReviewStatus.APPROVED or text_changed
            )
            if newly_approved:
                fields["reviewed_by"] = user if user and user.is_authenticated else None
                fields["reviewed_at"] = timezone.now()
            elif status != ReviewStatus.APPROVED:
                fields["reviewed_by"] = None
                fields["reviewed_at"] = None

            if current is None:
                model.objects.create(parent=instance, language=language, **fields)
            else:
                for key, value in fields.items():
                    setattr(current, key, value)
                current.save()
