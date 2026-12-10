"""
Entitlement rules: who may see Premium content.

All premium checks in the API go through has_premium_access(), so the rule
lives in exactly one place. The frontend's lock icons are only a hint.
"""

from datetime import timedelta

from django.db import transaction
from django.utils import timezone

from .models import Subscription

_CACHE_ATTR = "_active_subscription_cache"


def active_subscription(user):
    """The user's current active subscription, or None. Cached per request object."""
    if user is None or not user.is_authenticated:
        return None
    if not hasattr(user, _CACHE_ATTR):
        now = timezone.now()
        subscription = (
            Subscription.objects.filter(
                user=user, status=Subscription.Status.ACTIVE, starts_at__lte=now, ends_at__gt=now
            )
            .select_related("plan")
            .order_by("-ends_at")
            .first()
        )
        setattr(user, _CACHE_ATTR, subscription)
    return getattr(user, _CACHE_ATTR)


def has_premium_access(user):
    if user is None or not user.is_authenticated:
        return False
    if user.is_instructor:  # content staff must see everything they manage
        return True
    return active_subscription(user) is not None


@transaction.atomic
def activate_subscription(user, plan, *, granted_by=None, note=""):
    """
    Start (or extend) Premium for `user`. If they already have time left,
    the new period starts when the current one ends, so nobody loses days
    by renewing early.
    """
    now = timezone.now()
    latest_end = (
        Subscription.objects.select_for_update()
        .filter(user=user, status=Subscription.Status.ACTIVE, ends_at__gt=now)
        .order_by("-ends_at")
        .values_list("ends_at", flat=True)
        .first()
    )
    starts_at = max(now, latest_end) if latest_end else now
    subscription = Subscription.objects.create(
        user=user,
        plan=plan,
        status=Subscription.Status.ACTIVE,
        starts_at=starts_at,
        ends_at=starts_at + timedelta(days=plan.duration_days),
        granted_by=granted_by,
        note=note,
    )
    if hasattr(user, _CACHE_ATTR):
        delattr(user, _CACHE_ATTR)
    return subscription


def expire_overdue_subscriptions():
    """Mark ended subscriptions as expired (run daily; see the management command)."""
    return Subscription.objects.filter(
        status=Subscription.Status.ACTIVE, ends_at__lte=timezone.now()
    ).update(status=Subscription.Status.EXPIRED)
