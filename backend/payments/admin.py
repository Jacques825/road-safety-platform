from django.contrib import admin

from .models import Payment


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    """Read-only: payments are financial records."""

    list_display = ("created_at", "user", "plan", "provider", "provider_reference", "amount_rwf", "status")
    list_filter = ("provider", "status")
    search_fields = ("user__email", "provider_reference")

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False
