"""
Serializers for quizzes and exams.

SECURITY: `AttemptItemSerializer` only includes correctness, the correct
option and the explanation when `reveal` is true for that item, i.e. for
immediate-feedback practice after the learner answered, or once the whole
attempt is finished. Tests in tests.py check this.
"""

from django.utils import timezone
from rest_framework import serializers

from core.i18n import translated_fields
from courses.serializers import TopicSerializer

from .models import Attempt, Difficulty, FeedbackTiming


def _option_data(option, language):
    return {"id": option.id, **{"text": translated_fields(option, language, ("text",))["text"]}}


def _sign_data(sign, request, language):
    if sign is None:
        return None
    image = request.build_absolute_uri(sign.image.url) if sign.image else None
    return {"code": sign.code, "image": image, **translated_fields(sign, language, ("name",))}


def _image_url(field, request):
    return request.build_absolute_uri(field.url) if field else None


def should_reveal(attempt, item):
    if not attempt.is_open:
        return True
    return attempt.feedback_timing == FeedbackTiming.IMMEDIATE and item.selected_option_id is not None


def serialize_item(item, attempt, context):
    language, request = context["language"], context["request"]
    question = item.question
    options = list(question.options.all())
    data = {
        "position": item.position,
        "selected_option": item.selected_option_id,
        "flagged": item.flagged,
        "prompt": translated_fields(question, language, ("prompt",))["prompt"],
        "image": _image_url(question.image, request),
        "sign": _sign_data(question.sign, request, language),
        "options": [_option_data(option, language) for option in options],
    }
    if should_reveal(attempt, item):
        correct = next((o.id for o in options if o.is_correct), None)
        data.update({
            "is_correct": item.is_correct,
            "correct_option": correct,
            "explanation": translated_fields(question, language, ("explanation",))["explanation"],
            "topic": TopicSerializer(question.topic, context=context).data if question.topic else None,
        })
    return data


def serialize_attempt(attempt, context, *, include_items=True):
    data = {
        "id": attempt.id,
        "kind": attempt.kind,
        "status": attempt.status,
        "feedback_timing": attempt.feedback_timing,
        "started_at": attempt.started_at,
        "expires_at": attempt.expires_at,
        # Lets the client correct for a wrong device clock when showing the timer.
        "server_time": timezone.now(),
        "submitted_at": attempt.submitted_at,
        "question_count": attempt.max_score,
        "assessment": None,
        "topic": TopicSerializer(attempt.topic, context=context).data if attempt.topic else None,
    }
    if attempt.assessment:
        data["assessment"] = {"slug": attempt.assessment.slug,
                              **translated_fields(attempt.assessment, context["language"], ("title",))}
    if not attempt.is_open:
        data.update({"score": attempt.score, "max_score": attempt.max_score, "percent": attempt.percent,
                     "pass_mark_percent": attempt.pass_mark_percent, "passed": attempt.passed})
    if include_items:
        items = list(attempt.items.all())
        data["answered_count"] = sum(1 for item in items if item.selected_option_id)
        data["items"] = [serialize_item(item, attempt, context) for item in items]
    return data


class AssessmentSerializer(serializers.Serializer):
    def to_representation(self, assessment):
        context = self.context
        stats = context.get("stats", {}).get(assessment.id, {})
        return {
            "slug": assessment.slug,
            "kind": assessment.kind,
            "question_count": assessment.question_count,
            "time_limit_seconds": assessment.time_limit_seconds,
            "pass_mark_percent": assessment.pass_mark_percent,
            "feedback_timing": assessment.feedback_timing,
            "is_premium": assessment.is_premium,
            "is_locked": assessment.is_premium and not context["has_premium"],
            "attempt_count": stats.get("count", 0),
            "best_percent": stats.get("best"),
            **translated_fields(assessment, context["language"], ("title", "description", "instructions")),
        }


class StartAttemptSerializer(serializers.Serializer):
    assessment = serializers.SlugField(required=False)
    topic = serializers.SlugField(required=False, allow_null=True)
    difficulty = serializers.ChoiceField(choices=Difficulty.choices, required=False, allow_blank=True)
    question_count = serializers.IntegerField(min_value=1, max_value=50, default=10)


class AnswerSerializer(serializers.Serializer):
    position = serializers.IntegerField(min_value=1)
    option = serializers.IntegerField()


class FlagSerializer(serializers.Serializer):
    position = serializers.IntegerField(min_value=1)
    flagged = serializers.BooleanField()


class AttemptHistorySerializer(serializers.ModelSerializer):
    percent = serializers.IntegerField()
    title = serializers.SerializerMethodField()

    class Meta:
        model = Attempt
        fields = ("id", "kind", "status", "title", "started_at", "submitted_at", "score", "max_score",
                  "percent", "pass_mark_percent", "passed")

    def get_title(self, attempt):
        language = self.context["language"]
        if attempt.assessment:
            return translated_fields(attempt.assessment, language, ("title",))["title"]
        if attempt.topic:
            return translated_fields(attempt.topic, language, ("name",))["name"]
        return None

