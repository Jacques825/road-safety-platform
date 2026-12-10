"""Learner-facing serializers for topics, courses and lessons."""

from rest_framework import serializers

from core.i18n import translated_fields
from legal.serializers import LegalCitationSerializer


def _lines(text):
    return [line.strip() for line in (text or "").splitlines() if line.strip()]


class TranslatedSerializer(serializers.Serializer):
    """Base: subclasses list `translated = (...)` text fields to flatten."""

    translated = ()

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data.update(translated_fields(instance, self.context["language"], self.translated))
        return data


class TopicSerializer(TranslatedSerializer):
    translated = ("name", "description")
    slug = serializers.SlugField()
    icon = serializers.CharField()


class LessonSummarySerializer(TranslatedSerializer):
    translated = ("title", "summary")
    id = serializers.IntegerField()
    slug = serializers.SlugField()
    content_kind = serializers.CharField()
    estimated_minutes = serializers.IntegerField()
    is_premium = serializers.BooleanField(source="requires_premium")
    needs_review = serializers.BooleanField()

    def to_representation(self, lesson):
        data = super().to_representation(lesson)
        data["is_locked"] = lesson.requires_premium and not self.context["has_premium"]
        data["progress"] = self.context.get("progress", {}).get(lesson.id)
        return data


class CourseSerializer(TranslatedSerializer):
    translated = ("title", "summary")
    slug = serializers.SlugField()
    audience = serializers.CharField()
    is_premium = serializers.BooleanField()
    cover_image = serializers.ImageField()

    def to_representation(self, course):
        data = super().to_representation(course)
        lessons = course.visible_lessons
        progress = self.context.get("progress", {})
        data["is_locked"] = course.is_premium and not self.context["has_premium"]
        data["lesson_count"] = len(lessons)
        data["completed_count"] = sum(1 for lesson in lessons if progress.get(lesson.id) == "completed")
        data["estimated_minutes"] = sum(lesson.estimated_minutes for lesson in lessons)
        if self.context.get("include_lessons"):
            data["lessons"] = LessonSummarySerializer(lessons, many=True, context=self.context).data
        return data


class LessonMediaSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    kind = serializers.CharField()
    image = serializers.ImageField()
    video_provider = serializers.CharField()
    video_id = serializers.CharField()

    def to_representation(self, media):
        data = super().to_representation(media)
        captions = media.captions or {}
        language = self.context["language"]
        data["caption"] = captions.get(language) or captions.get("en") or next(iter(captions.values()), "")
        return data


class LessonDetailSerializer(TranslatedSerializer):
    translated = ("title", "summary", "objectives", "body", "key_points")
    id = serializers.IntegerField()
    slug = serializers.SlugField()
    content_kind = serializers.CharField()
    estimated_minutes = serializers.IntegerField()
    needs_review = serializers.BooleanField()
    updated_at = serializers.DateTimeField()

    def to_representation(self, lesson):
        data = super().to_representation(lesson)
        data["objectives"] = _lines(data["objectives"])
        data["key_points"] = _lines(data["key_points"])
        data["media"] = LessonMediaSerializer(lesson.media.all(), many=True, context=self.context).data
        data["legal_references"] = LegalCitationSerializer(lesson.legal_references.all(), many=True).data
        data["topic"] = TopicSerializer(lesson.topic, context=self.context).data if lesson.topic else None
        data["course"] = {"slug": lesson.course.slug,
                          **translated_fields(lesson.course, self.context["language"], ("title",))}
        return data
