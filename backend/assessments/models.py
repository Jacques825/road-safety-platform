from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.db.models import Q
from django.utils import timezone

from core.languages import Language
from core.models import ContentKind, TimeStampedModel, TranslationModel
from core.uploads import IMAGE_VALIDATORS, RandomName


class Difficulty(models.TextChoices):
    EASY = "easy", "Easy"
    MEDIUM = "medium", "Medium"
    HARD = "hard", "Hard"


class FeedbackTiming(models.TextChoices):
    IMMEDIATE = "immediate", "After each question"
    AFTER_SUBMIT = "after_submit", "After submitting"


class Question(TimeStampedModel):
    topic = models.ForeignKey("courses.Topic", null=True, blank=True, on_delete=models.SET_NULL,
                              related_name="questions")
    sign = models.ForeignKey("traffic_signs.TrafficSign", null=True, blank=True, on_delete=models.SET_NULL,
                             related_name="questions", help_text="Show this sign with the question")
    lessons = models.ManyToManyField("courses.Lesson", blank=True, related_name="questions",
                                     help_text="Lessons that teach the answer")
    image = models.ImageField(upload_to=RandomName("questions"), blank=True, validators=IMAGE_VALIDATORS)
    difficulty = models.CharField(max_length=10, choices=Difficulty.choices, default=Difficulty.MEDIUM)
    content_kind = models.CharField(max_length=20, choices=ContentKind.choices, default=ContentKind.PRACTICE)
    is_premium = models.BooleanField(default=False)
    is_active = models.BooleanField(default=False, help_text="Only active questions are used in quizzes")
    needs_review = models.BooleanField(default=True)
    legal_references = models.ManyToManyField("legal.LegalReference", blank=True, related_name="questions")

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["is_active", "is_premium", "topic"])]

    def __str__(self):
        return f"Question #{self.pk}"


class QuestionTranslation(TranslationModel):
    parent = models.ForeignKey(Question, on_delete=models.CASCADE, related_name="translations")
    prompt = models.TextField()
    explanation = models.TextField(help_text="Why the correct answer is correct")


class AnswerOption(TimeStampedModel):
    question = models.ForeignKey(Question, on_delete=models.CASCADE, related_name="options")
    is_correct = models.BooleanField(default=False)
    position = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["question", "position", "id"]
        constraints = [
            # The database itself refuses a second correct option.
            models.UniqueConstraint(fields=["question"], condition=Q(is_correct=True),
                                    name="one_correct_option_per_question"),
        ]

    def __str__(self):
        return f"Option #{self.pk} of question #{self.question_id}"


class AnswerOptionTranslation(TranslationModel):
    parent = models.ForeignKey(AnswerOption, on_delete=models.CASCADE, related_name="translations")
    text = models.CharField(max_length=500)


class Assessment(TimeStampedModel):
    """A configured quiz or mock exam: how many questions, which topics, timer, pass mark."""

    class Kind(models.TextChoices):
        PRACTICE = "practice", "Practice quiz"
        MOCK_EXAM = "mock_exam", "Mock examination"

    slug = models.SlugField(unique=True)
    kind = models.CharField(max_length=12, choices=Kind.choices)
    question_count = models.PositiveSmallIntegerField(validators=[MinValueValidator(1), MaxValueValidator(100)])
    time_limit_seconds = models.PositiveIntegerField(null=True, blank=True, help_text="Empty = no timer")
    pass_mark_percent = models.PositiveSmallIntegerField(
        null=True, blank=True, validators=[MaxValueValidator(100)],
        help_text="Practice criterion only; not an official pass mark",
    )
    feedback_timing = models.CharField(max_length=12, choices=FeedbackTiming.choices,
                                       default=FeedbackTiming.AFTER_SUBMIT)
    topics = models.ManyToManyField("courses.Topic", blank=True, related_name="assessments",
                                    help_text="Empty = all topics")
    difficulty = models.CharField(max_length=10, choices=Difficulty.choices, blank=True,
                                  help_text="Empty = all difficulties")
    is_premium = models.BooleanField(default=False)
    is_published = models.BooleanField(default=False)
    position = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["position", "slug"]

    def __str__(self):
        return self.slug


class AssessmentTranslation(TranslationModel):
    parent = models.ForeignKey(Assessment, on_delete=models.CASCADE, related_name="translations")
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    instructions = models.TextField(blank=True)


class Attempt(TimeStampedModel):
    """One sitting of a quiz or exam by one learner."""

    class Status(models.TextChoices):
        IN_PROGRESS = "in_progress", "In progress"
        SUBMITTED = "submitted", "Submitted"
        EXPIRED = "expired", "Time ran out"

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="attempts")
    assessment = models.ForeignKey(Assessment, null=True, blank=True, on_delete=models.SET_NULL,
                                   related_name="attempts")
    kind = models.CharField(max_length=12, choices=Assessment.Kind.choices)
    topic = models.ForeignKey("courses.Topic", null=True, blank=True, on_delete=models.SET_NULL,
                              related_name="+", help_text="For custom practice by topic")
    language = models.CharField(max_length=2, choices=Language.choices)
    feedback_timing = models.CharField(max_length=12, choices=FeedbackTiming.choices)
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.IN_PROGRESS, db_index=True)
    started_at = models.DateTimeField(default=timezone.now)
    expires_at = models.DateTimeField(null=True, blank=True)
    submitted_at = models.DateTimeField(null=True, blank=True)
    score = models.PositiveSmallIntegerField(default=0)
    max_score = models.PositiveSmallIntegerField(default=0)
    pass_mark_percent = models.PositiveSmallIntegerField(null=True, blank=True)
    passed = models.BooleanField(null=True)

    class Meta:
        ordering = ["-started_at"]
        indexes = [models.Index(fields=["user", "-started_at"])]

    def __str__(self):
        return f"Attempt #{self.pk} by {self.user_id}"

    @property
    def is_open(self):
        return self.status == self.Status.IN_PROGRESS

    @property
    def percent(self):
        return round(100 * self.score / self.max_score) if self.max_score else 0


class AttemptItem(models.Model):
    """A question inside an attempt, frozen in order when the attempt starts."""

    attempt = models.ForeignKey(Attempt, on_delete=models.CASCADE, related_name="items")
    question = models.ForeignKey(Question, on_delete=models.PROTECT, related_name="attempt_items")
    position = models.PositiveSmallIntegerField()
    selected_option = models.ForeignKey(AnswerOption, null=True, blank=True, on_delete=models.SET_NULL,
                                        related_name="+")
    is_correct = models.BooleanField(null=True)
    answered_at = models.DateTimeField(null=True, blank=True)
    flagged = models.BooleanField(default=False)

    class Meta:
        ordering = ["attempt", "position"]
        constraints = [
            models.UniqueConstraint(fields=["attempt", "position"], name="attempt_item_unique_position"),
            models.UniqueConstraint(fields=["attempt", "question"], name="attempt_item_unique_question"),
        ]
