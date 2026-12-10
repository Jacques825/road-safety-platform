from django.contrib import admin

from .models import AuditLog


def translation_inline(model, fields):
    """Build a tabular inline for a *Translation model."""
    return type(
        f"{model.__name__}Inline",
        (admin.StackedInline,),
        {"model": model, "extra": 0, "fields": ("language", *fields, "review_status"),
         "classes": ("collapse",) if len(fields) > 3 else ()},
    )


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    """Read-only: an audit log that can be edited is not an audit log."""

    list_display = ("created_at", "actor", "action", "target_type", "target_repr", "ip_address")
    list_filter = ("action", "target_type")
    search_fields = ("target_repr", "actor__email")

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False
