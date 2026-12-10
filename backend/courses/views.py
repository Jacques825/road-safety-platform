from django.db.models import Prefetch
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from assessments.services import available_questions
from core.content import PremiumRequired, learner_visible
from core.i18n import resolve_language
from progress.models import LessonProgress
from progress.services import record_lesson_progress
from subscriptions.services import has_premium_access

from .models import Course, Lesson, Topic
from .serializers import CourseSerializer, LessonDetailSerializer, TopicSerializer


def _context(request, **extra):
    return {
        "request": request,
        "language": resolve_language(request),
        "has_premium": has_premium_access(request.user),
        **extra,
    }


def _progress_map(user):
    if not user.is_authenticated:
        return {}
    return dict(LessonProgress.objects.filter(user=user).values_list("lesson_id", "status"))


def _courses_queryset():
    lessons = learner_visible(Lesson.objects.all()).prefetch_related("translations").order_by("position", "id")
    return learner_visible(Course.objects.all()).prefetch_related(
        "translations", Prefetch("lessons", queryset=lessons, to_attr="visible_lessons")
    )


class TopicListView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        topics = learner_visible(Topic.objects.prefetch_related("translations"), published_field=None)
        return Response(TopicSerializer(topics, many=True, context=_context(request)).data)


class CourseListView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        courses = _courses_queryset()
        audience = request.query_params.get("audience")
        if audience in (Course.Audience.BEGINNER, Course.Audience.LICENSED_DRIVER):
            courses = courses.filter(audience__in=[audience, Course.Audience.ALL])
        context = _context(request, progress=_progress_map(request.user))
        return Response(CourseSerializer(courses, many=True, context=context).data)


class CourseDetailView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, slug):
        course = get_object_or_404(_courses_queryset(), slug=slug)
        context = _context(request, progress=_progress_map(request.user), include_lessons=True)
        return Response(CourseSerializer(course, context=context).data)


def _get_lesson(request, course_slug, lesson_slug):
    queryset = learner_visible(Lesson.objects.filter(course__in=learner_visible(Course.objects.all())))
    lesson = get_object_or_404(
        queryset.select_related("course", "topic").prefetch_related(
            "translations", "course__translations", "topic__translations", "media",
            "legal_references__source",
        ),
        course__slug=course_slug,
        slug=lesson_slug,
    )
    if lesson.requires_premium and not has_premium_access(request.user):
        raise PremiumRequired()
    return lesson


class LessonDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, course_slug, lesson_slug):
        lesson = _get_lesson(request, course_slug, lesson_slug)
        context = _context(request)
        data = LessonDetailSerializer(lesson, context=context).data

        siblings = list(
            learner_visible(Lesson.objects.filter(course=lesson.course)).order_by("position", "id")
            .values_list("slug", flat=True)
        )
        index = siblings.index(lesson.slug)
        data["previous_slug"] = siblings[index - 1] if index > 0 else None
        data["next_slug"] = siblings[index + 1] if index + 1 < len(siblings) else None
        data["position"] = index + 1
        data["lesson_count"] = len(siblings)
        data["practice_question_count"] = available_questions(request.user).filter(lessons=lesson).count()
        data["progress"] = (
            LessonProgress.objects.filter(user=request.user, lesson=lesson).values_list("status", flat=True).first()
        )
        return Response(data)


class LessonProgressView(APIView):
    """POST {"action": "view"} when a lesson is opened, {"action": "complete"} when finished."""

    permission_classes = [IsAuthenticated]

    def post(self, request, course_slug, lesson_slug):
        lesson = _get_lesson(request, course_slug, lesson_slug)
        action = request.data.get("action")
        if action not in ("view", "complete"):
            return Response({"detail": "action must be 'view' or 'complete'.", "code": "invalid"},
                            status=status.HTTP_400_BAD_REQUEST)
        progress = record_lesson_progress(request.user, lesson, completed=action == "complete")
        return Response({"status": progress.status, "completed_at": progress.completed_at})
