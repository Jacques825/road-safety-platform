"""Serializers for the management API (instructors and administrators)."""

import json

from django.db import transaction
from rest_framework import serializers

from accounts.models import User
from assessments.models import (
    AnswerOption,
    AnswerOptionTranslation,
    Assessment,
    AssessmentTranslation,
    Question,
    QuestionTranslation,
)
from core.models import AuditLog
from core.serializers import NestedTranslationsMixin, translation_serializer_for
from courses.models import Course, CourseTranslation, Lesson, LessonMedia, LessonTranslation, Topic, TopicTranslation
from legal.models import LegalReference
from legal.rules import legal_basis_problem
from payments.models import Payment
from subscriptions.models import Subscription, SubscriptionPlan, SubscriptionPlanTranslation
from subscriptions.services import has_premium_access
from traffic_signs.models import SignCategory, SignCategoryTranslation, TrafficSign, TrafficSignTranslation

TIMESTAMPS = ("created_at", "updated_at")


def _current(attrs, instance, field, default=None):
    if field in attrs:
        return attrs[field]
    if instance is not None:
        value = getattr(instance, field)
        return list(value.all()) if hasattr(value, "all") else value
    return default


def _check_legal_basis(attrs, instance, flag_field):
    if not _current(attrs, instance, flag_field, False):
        return
    problem = legal_basis_problem(
        _current(attrs, instance, "content_kind"), _current(attrs, instance, "legal_references", [])
    )
    if problem:
        raise serializers.ValidationError({flag_field: problem})


# ---------------------------------------------------------------- content

class TopicSerializer(NestedTranslationsMixin, serializers.ModelSerializer):
    translations = translation_serializer_for(TopicTranslation, ("name", "description"))(many=True, required=False)

    class Meta:
        model = Topic
        fields = ("id", "slug", "icon", "position", "translations", *TIMESTAMPS)


class CourseSerializer(NestedTranslationsMixin, serializers.ModelSerializer):
    translations = translation_serializer_for(CourseTranslation, ("title", "summary"))(many=True, required=False)
    lesson_count = serializers.IntegerField(source="lessons.count", read_only=True)

    class Meta:
        model = Course
        fields = ("id", "slug", "audience", "cover_image", "is_premium", "is_published", "position",
                  "lesson_count", "translations", *TIMESTAMPS)
        read_only_fields = ("cover_image",)


class LessonSerializer(NestedTranslationsMixin, serializers.ModelSerializer):
    translations = translation_serializer_for(
        LessonTranslation, ("title", "summary", "objectives", "body", "key_points")
    )(many=True, required=False)
    legal_references = serializers.PrimaryKeyRelatedField(
        many=True, required=False, queryset=LegalReference.objects.all()
    )

    class Meta:
        model = Lesson
        fields = ("id", "course", "topic", "slug", "content_kind", "is_premium", "is_published", "needs_review",
                  "position", "estimated_minutes", "legal_references", "translations", *TIMESTAMPS)

    def validate(self, attrs):
        _check_legal_basis(attrs, self.instance, "is_published")
        return attrs


class CaptionsField(serializers.JSONField):
    """Accepts a JSON object, or a JSON string (multipart uploads send strings)."""

    def to_internal_value(self, data):
        if isinstance(data, str):
            try:
                data = json.loads(data or "{}")
            except ValueError:
                raise serializers.ValidationError("Enter valid JSON.")
        if not isinstance(data, dict) or not all(k in ("rw", "en", "fr") for k in data):
            raise serializers.ValidationError('Use the form {"rw": "...", "en": "...", "fr": "..."}.')
        return data


class LessonMediaSerializer(serializers.ModelSerializer):
    captions = CaptionsField(required=False)

    class Meta:
        model = LessonMedia
        fields = ("id", "lesson", "kind", "image", "video_provider", "video_id", "captions", "position",
                  *TIMESTAMPS)

    def validate(self, attrs):
        kind = _current(attrs, self.instance, "kind")
        if kind == LessonMedia.Kind.IMAGE and not _current(attrs, self.instance, "image"):
            raise serializers.ValidationError({"image": "Upload an image."})
        if kind == LessonMedia.Kind.VIDEO and not (
            _current(attrs, self.instance, "video_provider") and _current(attrs, self.instance, "video_id")
        ):
            raise serializers.ValidationError({"video_id": "Choose a video provider and enter the video ID."})
        return attrs


class SignCategorySerializer(NestedTranslationsMixin, serializers.ModelSerializer):
    translations = translation_serializer_for(SignCategoryTranslation, ("name", "description"))(
        many=True, required=False
    )
    sign_count = serializers.IntegerField(source="signs.count", read_only=True)

    class Meta:
        model = SignCategory
        fields = ("id", "slug", "position", "sign_count", "translations", *TIMESTAMPS)


class TrafficSignSerializer(NestedTranslationsMixin, serializers.ModelSerializer):
    translations = translation_serializer_for(
        TrafficSignTranslation, ("name", "meaning", "driver_action", "notes")
    )(many=True, required=False)
    legal_references = serializers.PrimaryKeyRelatedField(
        many=True, required=False, queryset=LegalReference.objects.all()
    )

    class Meta:
        model = TrafficSign
        fields = ("id", "category", "code", "image", "is_premium", "is_published", "needs_review", "position",
                  "legal_references", "translations", *TIMESTAMPS)
        read_only_fields = ("image",)


class OptionSerializer(serializers.ModelSerializer):
    id = serializers.IntegerField(required=False)
    translations = translation_serializer_for(AnswerOptionTranslation, ("text",))(many=True)

    class Meta:
        model = AnswerOption
        fields = ("id", "is_correct", "position", "translations")


class QuestionSerializer(NestedTranslationsMixin, serializers.ModelSerializer):
    translations = translation_serializer_for(QuestionTranslation, ("prompt", "explanation"))(
        many=True, required=False
    )
    options = OptionSerializer(many=True, required=False)
    legal_references = serializers.PrimaryKeyRelatedField(
        many=True, required=False, queryset=LegalReference.objects.all()
    )
    usage_count = serializers.SerializerMethodField()

    class Meta:
        model = Question
        fields = ("id", "topic", "sign", "lessons", "image", "difficulty", "content_kind", "is_premium",
                  "is_active", "needs_review", "legal_references", "usage_count", "translations", "options",
                  *TIMESTAMPS)
        read_only_fields = ("image",)

    USED_MESSAGE = ("This question has already been used in quizzes, so its answers can only be reworded. "
                    "To change which answer is correct, create a new question and deactivate this one.")

    def get_usage_count(self, question):
        return question.attempt_items.count()

    def validate(self, attrs):
        options = attrs.get("options")
        instance = self.instance
        is_active = _current(attrs, instance, "is_active", False)

        if options is not None:
            correct = sum(1 for option in options if option.get("is_correct"))
            if correct > 1:
                raise serializers.ValidationError({"options": "Only one answer can be correct."})
            if instance is not None and instance.attempt_items.exists():
                existing = {o.id: o.is_correct for o in instance.options.all()}
                sent = {o.get("id"): o.get("is_correct", False) for o in options}
                if sent != existing:
                    raise serializers.ValidationError({"options": self.USED_MESSAGE})

        if is_active:
            option_list = options if options is not None else [
                {"is_correct": o.is_correct, "translations": [{"language": t.language} for t in o.translations.all()]}
                for o in (instance.options.all() if instance else [])
            ]
            if len(option_list) < 2 or sum(1 for o in option_list if o.get("is_correct")) != 1:
                raise serializers.ValidationError(
                    {"is_active": "An active question needs at least two answers, exactly one of them correct."}
                )
            translations = attrs.get("translations")
            languages = {t["language"] for t in translations} if translations is not None else (
                {t.language for t in instance.translations.all()} if instance else set()
            )
            if not languages:
                raise serializers.ValidationError({"is_active": "Write the question in at least one language."})
            for option in option_list:
                if not languages <= {t["language"] for t in option["translations"]}:
                    raise serializers.ValidationError(
                        {"options": "Every answer must be written in every language the question is written in."}
                    )
            _check_legal_basis(attrs, instance, "is_active")
        return attrs

    @transaction.atomic
    def create(self, validated_data):
        options = validated_data.pop("options", [])
        question = super().create(validated_data)
        self._replace_options(question, options)
        return question

    @transaction.atomic
    def update(self, instance, validated_data):
        options = validated_data.pop("options", None)
        question = super().update(instance, validated_data)
        if options is not None:
            if question.attempt_items.exists():
                by_id = {o.id: o for o in question.options.all()}
                for data in options:
                    self._save_translations(by_id[data["id"]], data["translations"])
            else:
                self._replace_options(question, options)
        return question

    def _replace_options(self, question, options):
        question.options.all().delete()
        for index, data in enumerate(options, start=1):
            option = AnswerOption.objects.create(
                question=question, is_correct=data.get("is_correct", False), position=data.get("position", index)
            )
            self._save_translations(option, data.get("translations", []))


class AssessmentSerializer(NestedTranslationsMixin, serializers.ModelSerializer):
    translations = translation_serializer_for(AssessmentTranslation, ("title", "description", "instructions"))(
        many=True, required=False
    )

    class Meta:
        model = Assessment
        fields = ("id", "slug", "kind", "question_count", "time_limit_seconds", "pass_mark_percent",
                  "feedback_timing", "topics", "difficulty", "is_premium", "is_published", "position",
                  "translations", *TIMESTAMPS)


# ---------------------------------------------------------------- admin

class UserSerializer(serializers.ModelSerializer):
    is_premium = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ("id", "email", "first_name", "last_name", "role", "track", "preferred_language", "is_active",
                  "email_verified_at", "date_joined", "last_login", "is_premium")
        read_only_fields = ("email", "email_verified_at", "date_joined", "last_login")

    def get_is_premium(self, user):
        return has_premium_access(user)

    def validate(self, attrs):
        request_user = self.context["request"].user
        if self.instance == request_user:
            if attrs.get("role", request_user.role) != request_user.role or attrs.get("is_active") is False:
                raise serializers.ValidationError(
                    "You cannot change your own role or deactivate yourself. Ask another administrator."
                )
        return attrs


class PlanSerializer(NestedTranslationsMixin, serializers.ModelSerializer):
    translations = translation_serializer_for(SubscriptionPlanTranslation, ("name", "description", "features"))(
        many=True, required=False
    )

    class Meta:
        model = SubscriptionPlan
        fields = ("id", "code", "price_rwf", "duration_days", "is_active", "position", "translations", *TIMESTAMPS)


class SubscriptionSerializer(serializers.ModelSerializer):
    user_email = serializers.EmailField(source="user.email", read_only=True)
    plan_code = serializers.CharField(source="plan.code", read_only=True)
    granted_by_email = serializers.EmailField(source="granted_by.email", read_only=True, default=None)

    class Meta:
        model = Subscription
        fields = ("id", "user", "user_email", "plan", "plan_code", "status", "starts_at", "ends_at",
                  "cancelled_at", "granted_by_email", "note", *TIMESTAMPS)
        read_only_fields = fields


class GrantSubscriptionSerializer(serializers.Serializer):
    user = serializers.PrimaryKeyRelatedField(queryset=User.objects.filter(is_active=True))
    plan = serializers.PrimaryKeyRelatedField(queryset=SubscriptionPlan.objects.all())
    note = serializers.CharField(required=False, allow_blank=True, max_length=500)


class PaymentSerializer(serializers.ModelSerializer):
    user_email = serializers.EmailField(source="user.email", read_only=True)
    plan_code = serializers.CharField(source="plan.code", read_only=True)
    recorded_by_email = serializers.EmailField(source="recorded_by.email", read_only=True, default=None)

    class Meta:
        model = Payment
        fields = ("id", "user", "user_email", "plan", "plan_code", "subscription", "provider",
                  "provider_reference", "amount_rwf", "currency", "status", "payer_phone_masked",
                  "completed_at", "recorded_by_email", "note", *TIMESTAMPS)
        read_only_fields = fields


class RecordPaymentSerializer(serializers.Serializer):
    user = serializers.PrimaryKeyRelatedField(queryset=User.objects.filter(is_active=True))
    plan = serializers.PrimaryKeyRelatedField(queryset=SubscriptionPlan.objects.all())
    amount_rwf = serializers.IntegerField(min_value=1)
    reference = serializers.CharField(max_length=120, help_text="Receipt or transaction number")
    payer_phone = serializers.CharField(required=False, allow_blank=True, max_length=20)
    note = serializers.CharField(required=False, allow_blank=True, max_length=500)

    def validate_reference(self, value):
        if Payment.objects.filter(provider="manual", provider_reference=value).exists():
            raise serializers.ValidationError("A payment with this reference has already been recorded.")
        return value


class AuditLogSerializer(serializers.ModelSerializer):
    actor_email = serializers.EmailField(source="actor.email", read_only=True, default=None)

    class Meta:
        model = AuditLog
        fields = ("id", "created_at", "actor_email", "action", "target_type", "target_id", "target_repr",
                  "changes", "ip_address")
