"""
Management API: /api/manage/...

Content endpoints: instructors and administrators (IsInstructor).
Users, plans, subscriptions, payments, audit log, stats: administrators only.
Every write is recorded in the audit log.
"""

from datetime import timedelta

from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import transaction
from django.db.models import Count, Q, Sum
from django.db.models.functions import TruncDate
from django.utils import timezone
from rest_framework import mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError as DRFValidationError
from rest_framework.fields import ImageField
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import User
from assessments.models import Assessment, Attempt, Question
from core import audit
from core.languages import Language
from core.models import AuditLog, ReviewStatus
from core.permissions import IsInstructor, IsPlatformAdmin
from core.uploads import IMAGE_VALIDATORS
from core.viewsets import AuditedModelViewSet
from courses.models import Course, Lesson, LessonMedia, Topic
from legal.models import LegalReference, LegalSource
from legal.serializers import LegalReferenceManageSerializer, LegalSourceManageSerializer
from payments.models import Payment
from payments.providers import mask_phone
from progress.models import LessonProgress
from subscriptions.models import Subscription, SubscriptionPlan
from subscriptions.services import activate_subscription
from traffic_signs.models import SignCategory, TrafficSign

from . import serializers as s


def _search(queryset, request, *fields):
    term = (request.query_params.get("search") or "").strip()[:100]
    if not term:
        return queryset
    condition = Q()
    for field in fields:
        condition |= Q(**{f"{field}__icontains": term})
    return queryset.filter(condition).distinct()


def _bool_param(request, name):
    value = request.query_params.get(name)
    return None if value is None else value.lower() in ("1", "true", "yes")


class ImageUploadMixin:
    """POST multipart {"image": file} to /<id>/image/ to set, DELETE to remove."""

    image_field = "image"

    @action(detail=True, methods=["post", "delete"], parser_classes=[MultiPartParser, FormParser])
    def image(self, request, pk=None):
        instance = self.get_object()
        field = getattr(instance, self.image_field)
        if request.method == "DELETE":
            field.delete(save=True)
            audit.record(request, AuditLog.Action.UPDATE, instance, {self.image_field: None})
            return Response(status=status.HTTP_204_NO_CONTENT)

        upload = request.FILES.get("image")
        if upload is None:
            return Response({"image": ["Choose an image to upload."]}, status=status.HTTP_400_BAD_REQUEST)
        try:
            ImageField().to_internal_value(upload)  # Pillow verifies it really is an image
            for validator in IMAGE_VALIDATORS:
                validator(upload)
        except DjangoValidationError as error:
            return Response({"image": list(error.messages)}, status=status.HTTP_400_BAD_REQUEST)
        except DRFValidationError as error:
            return Response({"image": error.detail}, status=status.HTTP_400_BAD_REQUEST)

        if field:
            field.delete(save=False)
        field.save(upload.name, upload, save=True)
        audit.record(request, AuditLog.Action.UPDATE, instance, {self.image_field: f"<file {upload.name}>"})
        return Response({"image": request.build_absolute_uri(field.url)})


class ContentViewSet(AuditedModelViewSet):
    permission_classes = [IsInstructor]


# ---------------------------------------------------------------- content

class TopicViewSet(ContentViewSet):
    serializer_class = s.TopicSerializer

    def get_queryset(self):
        return _search(Topic.objects.prefetch_related("translations"), self.request, "slug", "translations__name")


class CourseViewSet(ImageUploadMixin, ContentViewSet):
    serializer_class = s.CourseSerializer
    image_field = "cover_image"

    def get_queryset(self):
        return _search(Course.objects.prefetch_related("translations"), self.request, "slug", "translations__title")


class LessonViewSet(ContentViewSet):
    serializer_class = s.LessonSerializer

    def get_queryset(self):
        queryset = Lesson.objects.select_related("course").prefetch_related("translations", "legal_references")
        params = self.request.query_params
        if params.get("course"):
            queryset = queryset.filter(course_id=params["course"])
        if _bool_param(self.request, "needs_review") is not None:
            queryset = queryset.filter(needs_review=_bool_param(self.request, "needs_review"))
        return _search(queryset, self.request, "slug", "translations__title")


class LessonMediaViewSet(ContentViewSet):
    serializer_class = s.LessonMediaSerializer
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def get_queryset(self):
        queryset = LessonMedia.objects.all()
        lesson = self.request.query_params.get("lesson")
        return queryset.filter(lesson_id=lesson) if lesson else queryset


class SignCategoryViewSet(ContentViewSet):
    serializer_class = s.SignCategorySerializer

    def get_queryset(self):
        return _search(SignCategory.objects.prefetch_related("translations"), self.request, "slug",
                       "translations__name")


class TrafficSignViewSet(ImageUploadMixin, ContentViewSet):
    serializer_class = s.TrafficSignSerializer

    def get_queryset(self):
        queryset = TrafficSign.objects.select_related("category").prefetch_related("translations",
                                                                                   "legal_references")
        if self.request.query_params.get("category"):
            queryset = queryset.filter(category_id=self.request.query_params["category"])
        if _bool_param(self.request, "needs_review") is not None:
            queryset = queryset.filter(needs_review=_bool_param(self.request, "needs_review"))
        return _search(queryset, self.request, "code", "translations__name")


class QuestionViewSet(ImageUploadMixin, ContentViewSet):
    serializer_class = s.QuestionSerializer

    def get_queryset(self):
        queryset = Question.objects.prefetch_related(
            "translations", "options__translations", "lessons", "legal_references"
        )
        params = self.request.query_params
        if params.get("topic"):
            queryset = queryset.filter(topic_id=params["topic"])
        if params.get("difficulty"):
            queryset = queryset.filter(difficulty=params["difficulty"])
        for flag in ("is_active", "needs_review", "is_premium"):
            if _bool_param(self.request, flag) is not None:
                queryset = queryset.filter(**{flag: _bool_param(self.request, flag)})
        return _search(queryset, self.request, "translations__prompt")


class AssessmentViewSet(ContentViewSet):
    serializer_class = s.AssessmentSerializer

    def get_queryset(self):
        return Assessment.objects.prefetch_related("translations", "topics")


class LegalSourceViewSet(ContentViewSet):
    serializer_class = LegalSourceManageSerializer

    def get_queryset(self):
        return _search(LegalSource.objects.all(), self.request, "title", "reference_number")


class LegalReferenceViewSet(ContentViewSet):
    serializer_class = LegalReferenceManageSerializer

    def get_queryset(self):
        queryset = LegalReference.objects.select_related("source", "verified_by")
        if self.request.query_params.get("source"):
            queryset = queryset.filter(source_id=self.request.query_params["source"])
        return _search(queryset, self.request, "provision", "source__title")


class ContentOverviewView(APIView):
    """Instructor home: what needs attention."""

    permission_classes = [IsInstructor]

    def get(self, request):
        all_languages = {code for code, _ in Language.choices}
        models = {
            "lessons": Lesson, "signs": TrafficSign, "questions": Question, "courses": Course,
            "topics": Topic, "sign_categories": SignCategory, "assessments": Assessment,
        }
        result = {}
        for key, model in models.items():
            translation_model = model.translations.rel.related_model
            counts = translation_model.objects.values("review_status").annotate(n=Count("id"))
            by_status = {row["review_status"]: row["n"] for row in counts}
            languages_per_item = (
                translation_model.objects.values("parent").annotate(n=Count("language", distinct=True))
            )
            complete = sum(1 for row in languages_per_item if row["n"] == len(all_languages))
            total = model.objects.count()
            entry = {
                "total": total,
                "translations_draft": by_status.get(ReviewStatus.DRAFT, 0),
                "translations_in_review": by_status.get(ReviewStatus.IN_REVIEW, 0),
                "translations_approved": by_status.get(ReviewStatus.APPROVED, 0),
                "missing_a_language": total - complete,
            }
            if hasattr(model, "needs_review"):
                entry["needs_review"] = model.objects.filter(needs_review=True).count()
            result[key] = entry
        result["legal_sources_unverified"] = LegalSource.objects.filter(status=LegalSource.Status.UNVERIFIED).count()
        result["legal_references_unverified"] = LegalReference.objects.filter(verified_on__isnull=True).count()
        return Response(result)


# ---------------------------------------------------------------- admin

class UserViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin, mixins.UpdateModelMixin,
                  viewsets.GenericViewSet):
    """Users are never deleted here (their history matters); deactivate instead."""

    permission_classes = [IsPlatformAdmin]
    serializer_class = s.UserSerializer

    def get_queryset(self):
        queryset = User.objects.order_by("-date_joined")
        role = self.request.query_params.get("role")
        if role in User.Role.values:
            queryset = queryset.filter(role=role)
        return _search(queryset, self.request, "email", "first_name", "last_name")

    def perform_update(self, serializer):
        old_role = serializer.instance.role
        user = serializer.save()
        action_type = AuditLog.Action.ROLE_CHANGE if user.role != old_role else AuditLog.Action.UPDATE
        changes = dict(self.request.data)
        if user.role != old_role:
            changes["previous_role"] = old_role
        audit.record(self.request, action_type, user, changes)


class PlanViewSet(AuditedModelViewSet):
    permission_classes = [IsPlatformAdmin]
    serializer_class = s.PlanSerializer
    queryset = SubscriptionPlan.objects.prefetch_related("translations")


class SubscriptionViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    permission_classes = [IsPlatformAdmin]
    serializer_class = s.SubscriptionSerializer

    def get_queryset(self):
        queryset = Subscription.objects.select_related("user", "plan", "granted_by")
        if self.request.query_params.get("status"):
            queryset = queryset.filter(status=self.request.query_params["status"])
        if self.request.query_params.get("user"):
            queryset = queryset.filter(user_id=self.request.query_params["user"])
        return _search(queryset, self.request, "user__email")

    @action(detail=False, methods=["post"])
    def grant(self, request):
        serializer = s.GrantSubscriptionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        subscription = activate_subscription(data["user"], data["plan"], granted_by=request.user,
                                             note=data.get("note", ""))
        audit.record(request, AuditLog.Action.SUBSCRIPTION_GRANT, subscription,
                     {"user": data["user"].pk, "plan": data["plan"].code, "note": data.get("note", "")})
        return Response(s.SubscriptionSerializer(subscription).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=["post"])
    def cancel(self, request, pk=None):
        subscription = self.get_object()
        if subscription.status != Subscription.Status.ACTIVE:
            return Response({"detail": "Only active subscriptions can be cancelled.", "code": "invalid"},
                            status=status.HTTP_400_BAD_REQUEST)
        subscription.status = Subscription.Status.CANCELLED
        subscription.cancelled_at = timezone.now()
        subscription.save(update_fields=["status", "cancelled_at", "updated_at"])
        audit.record(request, AuditLog.Action.UPDATE, subscription, {"status": "cancelled"})
        return Response(s.SubscriptionSerializer(subscription).data)


class PaymentViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    """Payment records are read-only, except for recording a manual payment."""

    permission_classes = [IsPlatformAdmin]
    serializer_class = s.PaymentSerializer

    def get_queryset(self):
        queryset = Payment.objects.select_related("user", "plan", "recorded_by")
        if self.request.query_params.get("status"):
            queryset = queryset.filter(status=self.request.query_params["status"])
        return _search(queryset, self.request, "user__email", "provider_reference")

    @action(detail=False, methods=["post"], url_path="record-manual")
    @transaction.atomic
    def record_manual(self, request):
        serializer = s.RecordPaymentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        subscription = activate_subscription(data["user"], data["plan"], granted_by=request.user,
                                             note=f"Manual payment {data['reference']}")
        payment = Payment.objects.create(
            user=data["user"], plan=data["plan"], subscription=subscription, provider="manual",
            provider_reference=data["reference"], amount_rwf=data["amount_rwf"],
            status=Payment.Status.SUCCEEDED, payer_phone_masked=mask_phone(data.get("payer_phone", "")),
            completed_at=timezone.now(), recorded_by=request.user, note=data.get("note", ""),
        )
        audit.record(request, AuditLog.Action.PAYMENT_RECORDED, payment,
                     {"user": data["user"].pk, "plan": data["plan"].code, "amount_rwf": data["amount_rwf"],
                      "reference": data["reference"]})
        return Response(s.PaymentSerializer(payment).data, status=status.HTTP_201_CREATED)


class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [IsPlatformAdmin]
    serializer_class = s.AuditLogSerializer

    def get_queryset(self):
        queryset = AuditLog.objects.select_related("actor")
        if self.request.query_params.get("action"):
            queryset = queryset.filter(action=self.request.query_params["action"])
        return _search(queryset, self.request, "actor__email", "target_type", "target_repr")


class StatsView(APIView):
    """Administrator dashboard numbers. Only real, computed figures."""

    permission_classes = [IsPlatformAdmin]

    def get(self, request):
        now = timezone.now()
        last_30, last_7 = now - timedelta(days=30), now - timedelta(days=7)
        finished_exams = Attempt.objects.filter(kind="mock_exam", passed__isnull=False, submitted_at__gte=last_30)
        exam_count = finished_exams.count()
        active_learner_ids = set(
            Attempt.objects.filter(started_at__gte=last_7).values_list("user_id", flat=True)
        ) | set(LessonProgress.objects.filter(last_viewed_at__gte=last_7).values_list("user_id", flat=True))

        signups = (
            User.objects.filter(date_joined__gte=last_30)
            .annotate(day=TruncDate("date_joined"))  # in Kigali time (settings.TIME_ZONE)
            .values("day").annotate(n=Count("id")).order_by("day")
        )
        return Response({
            "users": {
                "total": User.objects.count(),
                "by_role": dict(User.objects.values_list("role").annotate(n=Count("id"))),
                "new_last_30_days": User.objects.filter(date_joined__gte=last_30).count(),
                "active_last_7_days": len(active_learner_ids),
                "signups_by_day": [{"day": row["day"], "count": row["n"]} for row in signups],
            },
            "content": {
                "courses_published": Course.objects.filter(is_published=True).count(),
                "lessons_published": Lesson.objects.filter(is_published=True).count(),
                "signs_published": TrafficSign.objects.filter(is_published=True).count(),
                "questions_active": Question.objects.filter(is_active=True).count(),
            },
            "learning": {
                "lessons_completed_last_30_days": LessonProgress.objects.filter(
                    completed_at__gte=last_30).count(),
                "attempts_last_30_days": Attempt.objects.filter(started_at__gte=last_30).count(),
                "mock_exams_last_30_days": exam_count,
                "mock_exam_pass_rate_percent": round(
                    100 * finished_exams.filter(passed=True).count() / exam_count) if exam_count else None,
            },
            "revenue": {
                "active_subscriptions": Subscription.objects.filter(
                    status=Subscription.Status.ACTIVE, ends_at__gt=now).count(),
                "payments_last_30_days_rwf": Payment.objects.filter(
                    status=Payment.Status.SUCCEEDED, completed_at__gte=last_30
                ).aggregate(total=Sum("amount_rwf"))["total"] or 0,
            },
        })


class UserLookupView(APIView):
    """Small search used by admin forms (grant subscription, record payment)."""

    permission_classes = [IsPlatformAdmin]

    def get(self, request):
        users = _search(User.objects.filter(is_active=True), request, "email", "first_name", "last_name")[:10]
        return Response([{"id": u.id, "email": u.email, "name": u.get_full_name()} for u in users])

