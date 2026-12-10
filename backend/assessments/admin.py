from django.contrib import admin

from core.admin import translation_inline

from .models import (
    AnswerOption,
    AnswerOptionTranslation,
    Assessment,
    AssessmentTranslation,
    Attempt,
    AttemptItem,
    Question,
    QuestionTranslation,
)


@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = ("id", "topic", "difficulty", "content_kind", "is_active", "needs_review", "is_premium")
    list_filter = ("topic", "difficulty", "is_active", "needs_review", "is_premium")
    search_fields = ("translations__prompt",)
    filter_horizontal = ("lessons", "legal_references")
    inlines = [translation_inline(QuestionTranslation, ("prompt", "explanation"))]


@admin.register(AnswerOption)
class AnswerOptionAdmin(admin.ModelAdmin):
    list_display = ("id", "question", "is_correct", "position")
    inlines = [translation_inline(AnswerOptionTranslation, ("text",))]


@admin.register(Assessment)
class AssessmentAdmin(admin.ModelAdmin):
    list_display = ("slug", "kind", "question_count", "time_limit_seconds", "pass_mark_percent", "is_published")
    filter_horizontal = ("topics",)
    inlines = [translation_inline(AssessmentTranslation, ("title", "description", "instructions"))]


class AttemptItemInline(admin.TabularInline):
    model = AttemptItem
    extra = 0
    can_delete = False
    readonly_fields = ("position", "question", "selected_option", "is_correct", "answered_at", "flagged")


@admin.register(Attempt)
class AttemptAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "kind", "status", "score", "max_score", "passed", "started_at")
    list_filter = ("kind", "status")
    search_fields = ("user__email",)
    readonly_fields = [f.name for f in Attempt._meta.fields]
    inlines = [AttemptItemInline]
