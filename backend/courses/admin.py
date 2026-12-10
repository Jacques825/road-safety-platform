from django.contrib import admin

from core.admin import translation_inline

from .models import Course, CourseTranslation, Lesson, LessonMedia, LessonTranslation, Topic, TopicTranslation


@admin.register(Topic)
class TopicAdmin(admin.ModelAdmin):
    list_display = ("slug", "icon", "position")
    inlines = [translation_inline(TopicTranslation, ("name", "description"))]


@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = ("slug", "audience", "is_premium", "is_published", "position")
    list_filter = ("audience", "is_premium", "is_published")
    inlines = [translation_inline(CourseTranslation, ("title", "summary"))]


class LessonMediaInline(admin.TabularInline):
    model = LessonMedia
    extra = 0


@admin.register(Lesson)
class LessonAdmin(admin.ModelAdmin):
    list_display = ("slug", "course", "topic", "content_kind", "is_published", "needs_review", "position")
    list_filter = ("course", "content_kind", "is_published", "needs_review")
    search_fields = ("slug", "translations__title")
    filter_horizontal = ("legal_references",)
    inlines = [translation_inline(LessonTranslation, ("title", "summary", "objectives", "body", "key_points")),
               LessonMediaInline]
