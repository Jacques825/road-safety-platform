from django.contrib import admin

from .models import LegalReference, LegalSource


class LegalReferenceInline(admin.TabularInline):
    model = LegalReference
    extra = 0
    fields = ("provision", "summary", "verified_on", "verified_by")


@admin.register(LegalSource)
class LegalSourceAdmin(admin.ModelAdmin):
    list_display = ("title", "reference_number", "published_on", "status", "last_checked_on")
    list_filter = ("status",)
    search_fields = ("title", "reference_number")
    inlines = [LegalReferenceInline]
