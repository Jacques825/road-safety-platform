from rest_framework import viewsets

from . import audit
from .models import AuditLog


class AuditedModelViewSet(viewsets.ModelViewSet):
    """ModelViewSet that writes an AuditLog entry for every create/update/delete."""

    def perform_create(self, serializer):
        instance = serializer.save()
        audit.record(self.request, AuditLog.Action.CREATE, instance, dict(self.request.data))

    def perform_update(self, serializer):
        instance = serializer.save()
        audit.record(self.request, AuditLog.Action.UPDATE, instance, dict(self.request.data))

    def perform_destroy(self, instance):
        audit.record(self.request, AuditLog.Action.DELETE, instance)
        instance.delete()
