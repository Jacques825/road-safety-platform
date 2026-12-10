from django.contrib import admin

from core.admin import translation_inline

from .models import SignCategory, SignCategoryTranslation, TrafficSign, TrafficSignTranslation


@admin.register(SignCategory)
class SignCategoryAdmin(admin.ModelAdmin):
    list_display = ("slug", "position")
    inlines = [translation_inline(SignCategoryTranslation, ("name", "description"))]


@admin.register(TrafficSign)
class TrafficSignAdmin(admin.ModelAdmin):
    list_display = ("code", "category", "is_published", "needs_review", "is_premium")
    list_filter = ("category", "is_published", "needs_review", "is_premium")
    search_fields = ("code", "translations__name")
    filter_horizontal = ("legal_references",)
    inlines = [translation_inline(TrafficSignTranslation, ("name", "meaning", "driver_action", "notes"))]
