from django.contrib import admin

from core.admin import translation_inline

from .models import Subscription, SubscriptionPlan, SubscriptionPlanTranslation


@admin.register(SubscriptionPlan)
class SubscriptionPlanAdmin(admin.ModelAdmin):
    list_display = ("code", "price_rwf", "duration_days", "is_active")
    inlines = [translation_inline(SubscriptionPlanTranslation, ("name", "description", "features"))]


@admin.register(Subscription)
class SubscriptionAdmin(admin.ModelAdmin):
    list_display = ("user", "plan", "status", "starts_at", "ends_at", "granted_by")
    list_filter = ("status", "plan")
    search_fields = ("user__email",)
