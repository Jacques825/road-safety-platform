from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from core.i18n import resolve_language, translated_fields, with_visible_translation
from payments.models import Payment
from payments.providers import get_provider

from .models import Subscription, SubscriptionPlan
from .services import active_subscription, has_premium_access


def plan_data(plan, language):
    data = translated_fields(plan, language, ("name", "description", "features"))
    data["features"] = [line.strip() for line in data["features"].splitlines() if line.strip()]
    return {"code": plan.code, "price_rwf": plan.price_rwf, "duration_days": plan.duration_days, **data}


class PlanListView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        language = resolve_language(request)
        plans = with_visible_translation(SubscriptionPlan.objects.filter(is_active=True)).prefetch_related(
            "translations"
        )
        return Response({
            "plans": [plan_data(plan, language) for plan in plans],
            "online_payment_available": get_provider() is not None,
        })


class MySubscriptionView(APIView):
    def get(self, request):
        language = resolve_language(request)
        user = request.user
        current = active_subscription(user)
        history = Subscription.objects.filter(user=user).select_related("plan").prefetch_related(
            "plan__translations"
        )[:20]
        payments = Payment.objects.filter(user=user)[:20]
        return Response({
            "is_premium": has_premium_access(user),
            "premium_via_role": user.is_instructor,
            "current": {
                "plan": plan_data(current.plan, language),
                "starts_at": current.starts_at,
                "ends_at": current.ends_at,
            } if current else None,
            "history": [
                {"id": s.id, "plan_name": translated_fields(s.plan, language, ("name",))["name"],
                 "status": s.status, "starts_at": s.starts_at, "ends_at": s.ends_at}
                for s in history
            ],
            "payments": [
                {"id": p.id, "amount_rwf": p.amount_rwf, "status": p.status, "provider": p.provider,
                 "created_at": p.created_at, "completed_at": p.completed_at}
                for p in payments
            ],
        })
