"""
Learning progress, the dashboard summary and lesson recommendations.

Recommendation logic (kept deliberately simple and explainable):
1. Find topics where the learner answered at least MIN_ANSWERS questions
   with less than WEAK_THRESHOLD accuracy: "areas to improve".
2. Recommend unfinished lessons from those topics first.
3. Fill the rest with the next unfinished lessons in course order,
   for courses matching the learner's track.
"""

from django.db.models import Count, Q
from django.utils import timezone

from assessments.models import Attempt, AttemptItem
from core.content import learner_visible
from core.i18n import resolve_language, translated_fields
from courses.models import Course, Lesson, Topic
from subscriptions.services import has_premium_access

from .models import LessonProgress

MIN_ANSWERS = 3
WEAK_THRESHOLD = 0.7
MAX_RECOMMENDATIONS = 3


def record_lesson_progress(user, lesson, *, completed):
    progress, _ = LessonProgress.objects.get_or_create(user=user, lesson=lesson)
    progress.last_viewed_at = timezone.now()
    if completed and progress.status != LessonProgress.Status.COMPLETED:
        progress.status = LessonProgress.Status.COMPLETED
        progress.completed_at = progress.last_viewed_at
    progress.save()
    return progress


def _visible_lessons(user):
    courses = learner_visible(Course.objects.all())
    if user.track:
        courses = courses.filter(audience__in=[Course.Audience.ALL, user.track])
    return (
        learner_visible(Lesson.objects.filter(course__in=courses))
        .select_related("course", "topic")
        .prefetch_related("translations")
        .order_by("course__position", "course__slug", "position", "id")
    )


def _lesson_card(lesson, language, status=None):
    return {
        "id": lesson.id,
        "slug": lesson.slug,
        "course_slug": lesson.course.slug,
        "estimated_minutes": lesson.estimated_minutes,
        "progress": status,
        **translated_fields(lesson, language, ("title", "summary")),
    }


def topic_accuracy(user):
    rows = (
        AttemptItem.objects.filter(attempt__user=user, answered_at__isnull=False, question__topic__isnull=False)
        .values("question__topic")
        .annotate(total=Count("id"), correct=Count("id", filter=Q(is_correct=True)))
    )
    return {row["question__topic"]: (row["correct"], row["total"]) for row in rows}


def build_summary(request):
    user = request.user
    language = resolve_language(request)
    premium = has_premium_access(user)

    lessons = list(_visible_lessons(user))
    status_by_lesson = dict(
        LessonProgress.objects.filter(user=user).values_list("lesson_id", "status")
    )
    completed = sum(1 for lesson in lessons if status_by_lesson.get(lesson.id) == "completed")
    in_progress = sum(1 for lesson in lessons if status_by_lesson.get(lesson.id) == "in_progress")
    accessible = [lesson for lesson in lessons if premium or not lesson.requires_premium]

    # ---- Continue where you stopped ----
    continue_lesson = None
    last = (
        LessonProgress.objects.filter(user=user, status="in_progress", lesson__in=[l.id for l in accessible])
        .order_by("-last_viewed_at").select_related("lesson").first()
    )
    if last:
        continue_lesson = next(l for l in accessible if l.id == last.lesson_id)
    else:
        continue_lesson = next((l for l in accessible if status_by_lesson.get(l.id) != "completed"), None)

    # ---- Quiz and exam results ----
    finished = Attempt.objects.filter(user=user).exclude(status=Attempt.Status.IN_PROGRESS)
    practice = list(finished.filter(kind="practice").order_by("-submitted_at")[:10])
    exams = list(finished.filter(kind="mock_exam").order_by("-submitted_at")[:10])
    last_exam = exams[0] if exams else None

    # ---- Weak topics and recommendations ----
    accuracy = topic_accuracy(user)
    weak_topic_ids = sorted(
        (tid for tid, (correct, total) in accuracy.items() if total >= MIN_ANSWERS and correct / total < WEAK_THRESHOLD),
        key=lambda tid: accuracy[tid][0] / accuracy[tid][1],
    )
    topics = {t.id: t for t in Topic.objects.filter(id__in=accuracy.keys()).prefetch_related("translations")}

    unfinished = [l for l in accessible if status_by_lesson.get(l.id) != "completed"]
    recommended = [l for tid in weak_topic_ids for l in unfinished if l.topic_id == tid]
    for lesson in unfinished:
        if lesson not in recommended:
            recommended.append(lesson)
    recommended = recommended[:MAX_RECOMMENDATIONS]

    def topic_row(tid):
        correct, total = accuracy[tid]
        return {"slug": topics[tid].slug, **translated_fields(topics[tid], language, ("name",)),
                "correct": correct, "answered": total, "percent": round(100 * correct / total)}

    # ---- Recent activity ----
    activity = [
        {"type": "lesson_completed", "at": p.completed_at,
         **_lesson_card(p.lesson, language)}
        for p in LessonProgress.objects.filter(user=user, status="completed")
        .select_related("lesson__course").prefetch_related("lesson__translations").order_by("-completed_at")[:5]
    ] + [
        {"type": "attempt_finished", "at": a.submitted_at, "attempt_id": a.id, "kind": a.kind,
         "percent": a.percent, "passed": a.passed}
        for a in finished.order_by("-submitted_at")[:5]
    ]
    activity.sort(key=lambda entry: entry["at"], reverse=True)

    summary = {
        "lessons": {
            "total": len(lessons),
            "completed": completed,
            "in_progress": in_progress,
            "percent": round(100 * completed / len(lessons)) if lessons else 0,
        },
        "continue_lesson": _lesson_card(continue_lesson, language, status_by_lesson.get(continue_lesson.id))
        if continue_lesson else None,
        "practice": {
            "attempts": finished.filter(kind="practice").count(),
            "recent_average_percent": round(sum(a.percent for a in practice) / len(practice)) if practice else None,
        },
        "exams": {
            "attempts": finished.filter(kind="mock_exam").count(),
            "best_percent": max((a.percent for a in exams), default=None),
            "last": {"id": last_exam.id, "percent": last_exam.percent, "passed": last_exam.passed,
                     "submitted_at": last_exam.submitted_at} if last_exam else None,
        },
        "weak_topics": [topic_row(tid) for tid in weak_topic_ids[:3]],
        "recommended_lessons": [_lesson_card(l, language, status_by_lesson.get(l.id)) for l in recommended],
        "recent_activity": activity[:6],
        "analytics_locked": not premium,
        "topic_breakdown": None,
        "score_trend": None,
    }
    if premium:
        summary["topic_breakdown"] = sorted((topic_row(tid) for tid in accuracy), key=lambda r: r["percent"])
        trend = finished.order_by("-submitted_at")[:20]
        summary["score_trend"] = [
            {"attempt_id": a.id, "kind": a.kind, "percent": a.percent, "submitted_at": a.submitted_at}
            for a in reversed(list(trend))
        ]
    return summary
