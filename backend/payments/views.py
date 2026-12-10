from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from .providers import get_provider


class CheckoutView(APIView):
    def post(self, request):
        if get_provider() is None:
            return Response(
                {"detail": "Online payment is not available yet. Please contact us to upgrade.",
                 "code": "payments_unavailable"},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        # Implemented together with the first real provider (Phase 5).
        return Response({"detail": "Not implemented.", "code": "not_implemented"},
                        status=status.HTTP_501_NOT_IMPLEMENTED)
