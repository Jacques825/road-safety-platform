from django.core.exceptions import ValidationError
from django.core.validators import RegexValidator
from django.db import models

from core.models import ContentKind, TimeStampedModel, TranslationModel
from core.uploads import IMAGE_VALIDATORS, RandomName


class Topic(TimeStampedModel):
    """A subject area (e.g. right of way) shared by lessons and questions.
    Lets us say "you are weak on X, read these lessons"."""

    slug = models.SlugField(unique=True)
    icon = models.CharField(max_length=40, blank=True, help_text="Lucide icon name, e.g. 'traffic-cone'")
    position = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["position", "slug"]

    def __str__(self):
        return self.slug


class TopicTranslation(TranslationModel):
    parent = models.ForeignKey(Topic, on_delete=models.CASCADE, related_name="translations")
    name = models.CharField(max_length=150)
    description = models.TextField(blank=True)


class Course(TimeStampedModel):
    class Audience(models.TextChoices):
        ALL = "all", "Everyone"
        BEGINNER = "beginner", "Learners preparing for a licence"
        LICENSED_DRIVER = "licensed_driver", "Licensed drivers"

    slug = models.SlugField(unique=True)
    audience = models.CharField(max_length=20, choices=Audience.choices, default=Audience.ALL)
    cover_image = models.ImageField(upload_to=RandomName("courses"), blank=True, validators=IMAGE_VALIDATORS)
    is_premium = models.BooleanField(default=False)
    is_published = models.BooleanField(default=False)
    position = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["position", "slug"]

    def __str__(self):
        return self.slug


class CourseTranslation(TranslationModel):
    parent = models.ForeignKey(Course, on_delete=models.CASCADE, related_name="translations")
    title = models.CharField(max_length=200)
    summary = models.TextField(blank=True)


class Lesson(TimeStampedModel):
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name="lessons")
    topic = models.ForeignKey(Topic, null=True, blank=True, on_delete=models.SET_NULL, related_name="lessons")
    slug = models.SlugField()
    content_kind = models.CharField(max_length=20, choices=ContentKind.choices, default=ContentKind.SAFETY_ADVICE)
    is_premium = models.BooleanField(default=False)
    is_published = models.BooleanField(default=False)
    needs_review = models.BooleanField(
        default=True, help_text="Untick only after an expert has checked the content for accuracy."
    )
    position = models.PositiveIntegerField(default=0)
    estimated_minutes = models.PositiveSmallIntegerField(default=5)
    legal_references = models.ManyToManyField("legal.LegalReference", blank=True, related_name="lessons")

    class Meta:
        ordering = ["course", "position", "id"]
        constraints = [models.UniqueConstraint(fields=["course", "slug"], name="lesson_unique_slug_per_course")]
        indexes = [models.Index(fields=["course", "position"])]

    def __str__(self):
        return f"{self.course.slug}/{self.slug}"

    @property
    def requires_premium(self):
        return self.is_premium or self.course.is_premium


class LessonTranslation(TranslationModel):
    parent = models.ForeignKey(Lesson, on_delete=models.CASCADE, related_name="translations")
    title = models.CharField(max_length=200)
    summary = models.TextField(blank=True)
    objectives = models.TextField(blank=True, help_text="One learning objective per line")
    body = models.TextField(help_text="Lesson text. Supports ## headings, - lists, **bold** and > notes")
    key_points = models.TextField(blank=True, help_text="One 'remember this' point per line")


video_id_validator = RegexValidator(r"^[A-Za-z0-9_-]{6,64}$", "Enter only the video ID, not the full URL.")


class LessonMedia(TimeStampedModel):
    class Kind(models.TextChoices):
        IMAGE = "image", "Image"
        VIDEO = "video", "Video"

    class VideoProvider(models.TextChoices):
        YOUTUBE = "youtube", "YouTube"
        VIMEO = "vimeo", "Vimeo"

    lesson = models.ForeignKey(Lesson, on_delete=models.CASCADE, related_name="media")
    kind = models.CharField(max_length=10, choices=Kind.choices)
    image = models.ImageField(upload_to=RandomName("lessons"), blank=True, validators=IMAGE_VALIDATORS)
    video_provider = models.CharField(max_length=10, choices=VideoProvider.choices, blank=True)
    video_id = models.CharField(max_length=64, blank=True, validators=[video_id_validator])
    captions = models.JSONField(default=dict, blank=True, help_text='{"rw": "...", "en": "...", "fr": "..."}')
    position = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["lesson", "position", "id"]

    def clean(self):
        if self.kind == self.Kind.IMAGE and not self.image:
            raise ValidationError({"image": "Upload an image."})
        if self.kind == self.Kind.VIDEO and not (self.video_provider and self.video_id):
            raise ValidationError({"video_id": "Choose a video provider and enter the video ID."})
