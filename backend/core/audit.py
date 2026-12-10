"""Helpers for writing AuditLog entries."""

from django.core.files import File

from .models import AuditLog

SENSITIVE_KEYS = {"password", "password1", "password2", "new_password", "current_password", "token"}


def client_ip(request):
    # REMOTE_ADDR is set by the server and cannot be forged by the client.
    # Behind a reverse proxy in production this is configured in Phase 7.
    return request.META.get("REMOTE_ADDR") if request is not None else None


def _clean(value):
    if isinstance(value, dict):
        return {k: ("***" if k in SENSITIVE_KEYS else _clean(v)) for k, v in value.items()}
    if isinstance(value, (list, tuple)):
        return [_clean(v) for v in value]
    if isinstance(value, File):
        return f"<file {getattr(value, 'name', '')}>"
    if isinstance(value, (str, int, float, bool)) or value is None:
        return value if not isinstance(value, str) else value[:500]
    if hasattr(value, "pk"):
        return value.pk
    return str(value)[:500]


def record(request, action, target, changes=None):
    actor = getattr(request, "user", None)
    AuditLog.objects.create(
        actor=actor if actor is not None and actor.is_authenticated else None,
        action=action,
        target_type=target._meta.label if hasattr(target, "_meta") else str(type(target).__name__),
        target_id=str(getattr(target, "pk", "") or ""),
        target_repr=str(target)[:255],
        changes=_clean(changes or {}),
        ip_address=client_ip(request),
    )
