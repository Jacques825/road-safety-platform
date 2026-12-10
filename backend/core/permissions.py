from rest_framework.permissions import BasePermission


class IsInstructor(BasePermission):
    """Instructors and administrators: may manage educational content."""

    message = "Only instructors and administrators can do this."

    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and user.is_active and user.is_instructor)


class IsPlatformAdmin(BasePermission):
    """Administrators only: users, subscriptions, payments, reports."""

    message = "Only administrators can do this."

    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and user.is_active and user.is_platform_admin)
