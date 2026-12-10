from django.db.models import Count, Q
from django.shortcuts import get_object_or_404
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from core.content import PremiumRequired, learner_visible
from core.i18n import resolve_language, translated_fields, visible_statuses
from legal.serializers import LegalCitationSerializer
from subscriptions.services import has_premium_access

from .models import SignCategory, TrafficSign

SIGN_TEXT = ("name", "meaning", "driver_action", "notes")


def _image(request, sign):
    return request.build_absolute_uri(sign.image.url) if sign.image else None


def _sign_card(request, sign, language, premium):
    return {
        "code": sign.code,
        "image": _image(request, sign),
        "category": sign.category.slug,
        "is_premium": sign.is_premium,
        "is_locked": sign.is_premium and not premium,
        "needs_review": sign.needs_review,
        **translated_fields(sign, language, ("name",)),
    }


class SignCategoryListView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        language = resolve_language(request)
        visible_signs = learner_visible(TrafficSign.objects.all())
        categories = learner_visible(SignCategory.objects.prefetch_related("translations"), published_field=None)
        counts = dict(visible_signs.values("category").annotate(n=Count("id")).values_list("category", "n"))
        return Response([
            {"slug": c.slug, "sign_count": counts.get(c.id, 0),
             **translated_fields(c, language, ("name", "description"))}
            for c in categories
        ])


class SignListView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        language = resolve_language(request)
        premium = has_premium_access(request.user)
        signs = learner_visible(TrafficSign.objects.select_related("category").prefetch_related("translations"))

        category = request.query_params.get("category")
        if category:
            signs = signs.filter(category__slug=category)
        search = (request.query_params.get("search") or "").strip()[:100]
        if search:
            signs = signs.filter(
                Q(code__icontains=search)
                | Q(translations__name__icontains=search, translations__review_status__in=visible_statuses())
                | Q(translations__meaning__icontains=search, translations__review_status__in=visible_statuses())
            ).distinct()
        return Response([_sign_card(request, sign, language, premium) for sign in signs])


class SignDetailView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, code):
        language = resolve_language(request)
        premium = has_premium_access(request.user)
        sign = get_object_or_404(
            learner_visible(TrafficSign.objects.select_related("category")).prefetch_related(
                "translations", "category__translations", "legal_references__source",
            ),
            code=code,
        )
        if sign.is_premium and not premium:
            raise PremiumRequired()
        siblings = list(
            learner_visible(TrafficSign.objects.filter(category=sign.category)).values_list("code", flat=True)
        )
        index = siblings.index(sign.code)
        return Response({
            **_sign_card(request, sign, language, premium),
            **translated_fields(sign, language, SIGN_TEXT),
            "category_name": translated_fields(sign.category, language, ("name",))["name"],
            "legal_references": LegalCitationSerializer(sign.legal_references.all(), many=True).data,
            "previous_code": siblings[index - 1] if index > 0 else None,
            "next_code": siblings[index + 1] if index + 1 < len(siblings) else None,
        })
