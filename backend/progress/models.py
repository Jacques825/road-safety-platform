from django.conf import settings
from django.db import models
from django.utils import timezone

from core.models import TimeStampedModel


class LessonProgress(TimeStampedModel):
    class Status(models.TextChoices):
        IN_PROGRESS = "in_progress", "In progress"
        COMPLETED = "completed", "Completed"

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="lesson_progress")
    lesson = models.ForeignKey("courses.Lesson", on_delete=models.CASCADE, related_name="progress")
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.IN_PROGRESS)
    completed_at = models.DateTimeField(null=True, blank=True)
    last_viewed_at = models.DateTimeField(default=timezone.now)

    class Meta:
        constraints = [models.UniqueConstraint(fields=["user", "lesson"], name="progress_unique_user_lesson")]
        indexes = [models.Index(fields=["user", "-last_viewed_at"])]
        verbose_name_plural = "lesson progress"

    def __str__(self):
        return f"{self.user_id} / {self.lesson_id}: {self.status}"
