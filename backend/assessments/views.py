from django.db.models import Count, Prefetch
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView

from core.content import learner_visible
from core.i18n import resolve_language
from courses.models import Topic
from subscriptions.services import has_premium_access

from . import services
from .models import AnswerOption, Assessment, Attempt, AttemptItem
from .serializers import (
    AnswerSerializer,
    AssessmentSerializer,
    AttemptHistorySerializer,
    FlagSerializer,
    StartAttemptSerializer,
    serialize_attempt,
    serialize_item,
)


def _context(request):
    return {"request": request, "language": resolve_language(request),
            "has_premium": has_premium_access(request.user)}


def _attempt_queryset(user):
    items = AttemptItem.objects.select_related("question__topic", "question__sign").prefetch_related(
        "question__translations",
        "question__topic__translations",
        "question__sign__translations",
        Prefetch("question__options", queryset=AnswerOption.objects.prefetch_related("translations")),
    )
    return Attempt.objects.filter(user=user).select_related("assessment", "topic").prefetch_related(
        "assessment__translations", "topic__translations", Prefetch("items", queryset=items)
    )


def _load_attempt(request, pk):
    attempt = get_object_or_404(_attempt_queryset(request.user), pk=pk)
    refreshed = services.close_if_expired(attempt)
    if refreshed is not attempt:  # it was just marked: reload with prefetches
        attempt = get_object_or_404(_attempt_queryset(request.user), pk=pk)
    return attempt


class AssessmentListView(APIView):
    def get(self, request):
        assessments = learner_visible(Assessment.objects.prefetch_related("translations"))
        kind = request.query_params.get("kind")
        if kind in Assessment.Kind.values:
            assessments = assessments.filter(kind=kind)
        stats = {
            row["assessment"]: {"count": row["count"], "best": None}
            for row in Attempt.objects.filter(user=request.user, assessment__isnull=False)
            .values("assessment").annotate(count=Count("id"))
        }
        for attempt in Attempt.objects.filter(user=request.user, assessment__isnull=False).exclude(
            status=Attempt.Status.IN_PROGRESS
        ):
            entry = stats.setdefault(attempt.assessment_id, {"count": 0, "best": None})
            entry["best"] = max(entry["best"] or 0, attempt.percent)
        context = {**_context(request), "stats": stats}
        return Response(AssessmentSerializer(assessments, many=True, context=context).data)


class AttemptListCreateView(generics.ListAPIView):
    serializer_class = AttemptHistorySerializer

    def get_queryset(self):
        queryset = Attempt.objects.filter(user=self.request.user).select_related("assessment", "topic")
        queryset = queryset.prefetch_related("assessment__translations", "topic__translations")
        kind = self.request.query_params.get("kind")
        if kind in Assessment.Kind.values:
            queryset = queryset.filter(kind=kind)
        return queryset

    def get_serializer_context(self):
        return {**super().get_serializer_context(), "language": resolve_language(self.request)}

    def post(self, request):
        serializer = StartAttemptSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        assessment = topic = None
        if data.get("assessment"):
            assessment = get_object_or_404(learner_visible(Assessment.objects.all()), slug=data["assessment"])
        elif data.get("topic"):
            topic = get_object_or_404(Topic, slug=data["topic"])

        attempt = services.start_attempt(
            request, assessment=assessment, topic=topic,
            difficulty=data.get("difficulty", ""), question_count=data["question_count"],
        )
        attempt = get_object_or_404(_attempt_queryset(request.user), pk=attempt.pk)
        return Response(serialize_attempt(attempt, _context(request)), status=status.HTTP_201_CREATED)


class AttemptDetailView(APIView):
    def get(self, request, pk):
        attempt = _load_attempt(request, pk)
        return Response(serialize_attempt(attempt, _context(request)))


class AttemptAnswerView(APIView):
    def post(self, request, pk):
        attempt = _load_attempt(request, pk)
        serializer = AnswerSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        services.answer(attempt, position=serializer.validated_data["position"],
                        option_id=serializer.validated_data["option"])
        attempt = get_object_or_404(_attempt_queryset(request.user), pk=pk)
        item = next(i for i in attempt.items.all() if i.position == serializer.validated_data["position"])
        return Response(serialize_item(item, attempt, _context(request)))


class AttemptFlagView(APIView):
    def post(self, request, pk):
        attempt = _load_attempt(request, pk)
        serializer = FlagSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        services.set_flag(attempt, **serializer.validated_data)
        return Response(status=status.HTTP_204_NO_CONTENT)


class AttemptSubmitView(APIView):
    def post(self, request, pk):
        attempt = _load_attempt(request, pk)
        if attempt.is_open:
            services.finalize(attempt)
        attempt = get_object_or_404(_attempt_queryset(request.user), pk=pk)
        return Response(serialize_attempt(attempt, _context(request)))

