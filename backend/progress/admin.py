from django.contrib import admin

from .models import LessonProgress


@admin.register(LessonProgress)
class LessonProgressAdmin(admin.ModelAdmin):
    list_display = ("user", "lesson", "status", "completed_at", "last_viewed_at")
    list_filter = ("status",)
    search_fields = ("user__email",)
