"""
The quiz and examination engine.

Everything that decides a score happens here, on the server:
* questions are chosen and frozen in order when the attempt starts;
* correctness is computed when an answer arrives, but is only revealed
  to the learner when the attempt's feedback timing allows it;
* the deadline is the server's `expires_at`, so changing the phone's clock
  or the page's JavaScript changes nothing.
"""

from datetime import timedelta

from django.conf import settings
from django.db import transaction
from django.db.models import Count, Q
from django.utils import timezone
from rest_framework.exceptions import APIException, PermissionDenied, ValidationError

from core.content import PremiumRequired, learner_visible
from core.i18n import resolve_language
from subscriptions.services import has_premium_access

from .models import AnswerOption, Assessment, Attempt, AttemptItem, FeedbackTiming, Question


class NotEnoughQuestions(APIException):
    status_code = 409
    default_detail = "There are not enough questions available for this yet. Please try another topic."
    default_code = "not_enough_questions"


class DailyLimitReached(PermissionDenied):
    default_detail = "You have used today's free practice sessions. Come back tomorrow, or upgrade to Premium."
    default_code = "daily_limit"


class AttemptClosed(APIException):
    status_code = 409
    default_detail = "This attempt is already finished."
    default_code = "attempt_closed"


def available_questions(user):
    """Questions this user may be asked: active, reviewed, with a correct option."""
    questions = learner_visible(Question.objects.all(), published_field="is_active")
    questions = questions.annotate(
        option_count=Count("options", distinct=True),
        correct_count=Count("options", filter=Q(options__is_correct=True), distinct=True),
    ).filter(option_count__gte=2, correct_count=1)
    if not has_premium_access(user):
        questions = questions.filter(is_premium=False)
    return questions


def _check_daily_limit(user):
    if has_premium_access(user):
        return
    start_of_day = timezone.localtime().replace(hour=0, minute=0, second=0, microsecond=0)
    if Attempt.objects.filter(user=user, started_at__gte=start_of_day).count() >= settings.FREE_ATTEMPTS_PER_DAY:
        raise DailyLimitReached()


@transaction.atomic
def start_attempt(request, *, assessment=None, topic=None, difficulty="", question_count=10):
    user = request.user
    premium = has_premium_access(user)
    _check_daily_limit(user)

    pool = available_questions(user)
    if assessment is not None:
        if assessment.is_premium and not premium:
            raise PremiumRequired()
        topic_ids = list(assessment.topics.values_list("id", flat=True))
        if topic_ids:
            pool = pool.filter(topic_id__in=topic_ids)
        if assessment.difficulty:
            pool = pool.filter(difficulty=assessment.difficulty)
        wanted = assessment.question_count
        kind = assessment.kind
        feedback = assessment.feedback_timing
        time_limit = assessment.time_limit_seconds
        pass_mark = assessment.pass_mark_percent
    else:
        if topic is not None:
            pool = pool.filter(topic=topic)
        if difficulty:
            pool = pool.filter(difficulty=difficulty)
        wanted = question_count if premium else min(question_count, settings.FREE_PRACTICE_MAX_QUESTIONS)
        kind = Assessment.Kind.PRACTICE
        feedback = FeedbackTiming.IMMEDIATE
        time_limit = None
        pass_mark = None

    question_ids = list(pool.order_by("?").values_list("id", flat=True)[:wanted])
    # A mock exam with fewer questions than configured would misrepresent
    # the exam, so it needs the full set. Practice can run with what exists.
    if not question_ids or (kind == Assessment.Kind.MOCK_EXAM and len(question_ids) < wanted):
        raise NotEnoughQuestions()

    now = timezone.now()
    attempt = Attempt.objects.create(
        user=user,
        assessment=assessment,
        kind=kind,
        topic=topic,
        language=resolve_language(request),
        feedback_timing=feedback,
        started_at=now,
        expires_at=now + timedelta(seconds=time_limit) if time_limit else None,
        max_score=len(question_ids),
        pass_mark_percent=pass_mark,
    )
    AttemptItem.objects.bulk_create(
        AttemptItem(attempt=attempt, question_id=qid, position=index)
        for index, qid in enumerate(question_ids, start=1)
    )
    return attempt


def is_past_deadline(attempt, *, grace_seconds=0):
    if attempt.expires_at is None:
        return False
    return timezone.now() > attempt.expires_at + timedelta(seconds=grace_seconds)


@transaction.atomic
def finalize(attempt, *, expired=False):
    """Mark the attempt. Unanswered questions count as wrong."""
    attempt = Attempt.objects.select_for_update().get(pk=attempt.pk)
    if not attempt.is_open:
        return attempt
    attempt.items.filter(selected_option__isnull=True).update(is_correct=False)
    attempt.score = attempt.items.filter(is_correct=True).count()
    attempt.status = Attempt.Status.EXPIRED if expired else Attempt.Status.SUBMITTED
    attempt.submitted_at = timezone.now()
    if attempt.pass_mark_percent is not None and attempt.max_score:
        attempt.passed = attempt.percent >= attempt.pass_mark_percent
    attempt.save()
    return attempt


def close_if_expired(attempt):
    """Called whenever an attempt is read: an exam whose time is up gets marked."""
    if attempt.is_open and is_past_deadline(attempt, grace_seconds=settings.EXAM_SUBMIT_GRACE_SECONDS):
        return finalize(attempt, expired=True)
    return attempt


@transaction.atomic
def answer(attempt, *, position, option_id):
    attempt = Attempt.objects.select_for_update().get(pk=attempt.pk)
    if not attempt.is_open:
        raise AttemptClosed()
    if is_past_deadline(attempt):
        raise AttemptClosed("Time is up. Your answers have been submitted.")

    item = attempt.items.select_related("question").filter(position=position).first()
    if item is None:
        raise ValidationError({"position": "There is no question with this number in the attempt."})
    if attempt.feedback_timing == FeedbackTiming.IMMEDIATE and item.selected_option_id is not None:
        raise ValidationError({"option": "You have already answered this question."})

    option = AnswerOption.objects.filter(pk=option_id, question=item.question).first()
    if option is None:
        raise ValidationError({"option": "This answer does not belong to the question."})

    item.selected_option = option
    item.is_correct = option.is_correct
    item.answered_at = timezone.now()
    item.save(update_fields=["selected_option", "is_correct", "answered_at"])
    return item


def set_flag(attempt, *, position, flagged):
    if not attempt.is_open:
        raise AttemptClosed()
    updated = attempt.items.filter(position=position).update(flagged=bool(flagged))
    if not updated:
        raise ValidationError({"position": "There is no question with this number in the attempt."})
