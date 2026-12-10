"""Test helpers: small factories and a base test case. Used by tests only."""

from django.core.cache import cache
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from accounts.models import User
from assessments.models import (
    AnswerOption,
    AnswerOptionTranslation,
    Assessment,
    AssessmentTranslation,
    Question,
    QuestionTranslation,
)
from core.models import ContentKind, ReviewStatus
from courses.models import Course, CourseTranslation, Lesson, LessonTranslation, Topic, TopicTranslation
from subscriptions.models import SubscriptionPlan
from subscriptions.services import activate_subscription

APPROVED = ReviewStatus.APPROVED
_counter = {"n": 0}


def _next():
    _counter["n"] += 1
    return _counter["n"]


def make_user(role=User.Role.LEARNER, premium=False, **extra):
    email = extra.pop("email", None) or f"user{_next()}@example.rw"
    user = User.objects.create_user(email=email, password="Safe-pass-123", role=role, **extra)
    if premium:
        plan = SubscriptionPlan.objects.get_or_create(
            code="test-premium", defaults={"price_rwf": 1000, "duration_days": 30}
        )[0]
        activate_subscription(user, plan)
    return user


def make_topic(slug=None):
    topic = Topic.objects.create(slug=slug or f"topic-{_next()}")
    TopicTranslation.objects.create(parent=topic, language="en", name=f"Topic {topic.slug}", review_status=APPROVED)
    return topic


def make_course(slug=None, *, is_premium=False, is_published=True, status=APPROVED):
    course = Course.objects.create(slug=slug or f"course-{_next()}", is_premium=is_premium,
                                   is_published=is_published)
    CourseTranslation.objects.create(parent=course, language="en", title="Course", review_status=status)
    return course


def make_lesson(course, slug=None, *, topic=None, is_premium=False, is_published=True, needs_review=False,
                status=APPROVED, kind=ContentKind.SAFETY_ADVICE, position=0):
    lesson = Lesson.objects.create(course=course, slug=slug or f"lesson-{_next()}", topic=topic,
                                   is_premium=is_premium, is_published=is_published, needs_review=needs_review,
                                   content_kind=kind, position=position)
    LessonTranslation.objects.create(parent=lesson, language="en", title=f"Lesson {lesson.slug}",
                                     body="Body", review_status=status)
    return lesson


def make_question(*, topic=None, is_premium=False, correct=0, options=3, is_active=True, needs_review=False):
    question = Question.objects.create(topic=topic, is_premium=is_premium, is_active=is_active,
                                       needs_review=needs_review)
    QuestionTranslation.objects.create(parent=question, language="en", prompt="Prompt?",
                                       explanation="Because.", review_status=APPROVED)
    for index in range(options):
        option = AnswerOption.objects.create(question=question, is_correct=index == correct, position=index)
        AnswerOptionTranslation.objects.create(parent=option, language="en", text=f"Option {index}",
                                               review_status=APPROVED)
    return question


def make_assessment(slug=None, *, kind=Assessment.Kind.MOCK_EXAM, question_count=3, time_limit=600,
                    pass_mark=60, feedback="after_submit", is_premium=False):
    assessment = Assessment.objects.create(
        slug=slug or f"exam-{_next()}", kind=kind, question_count=question_count, time_limit_seconds=time_limit,
        pass_mark_percent=pass_mark, feedback_timing=feedback, is_premium=is_premium, is_published=True,
    )
    AssessmentTranslation.objects.create(parent=assessment, language="en", title="Exam", review_status=APPROVED)
    return assessment


@override_settings(CONTENT_SHOW_UNREVIEWED=False)
class APITestCase(TestCase):
    """Base class: fresh API client, empty throttle cache, production-like content rules."""

    def setUp(self):
        cache.clear()
        self.client = APIClient()

    def login(self, user):
        self.client.force_authenticate(user)
        return user
