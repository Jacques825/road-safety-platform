from django.db.models import ProtectedError
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import exception_handler as drf_exception_handler


def exception_handler(exc, context):
    """
    DRF's handler, plus:
    * every error body carries a machine-readable "code" next to "detail",
      so the frontend can react (e.g. show an upgrade prompt);
    * deleting something still in use returns 409 with a clear message
      instead of a server error.
    """
    if isinstance(exc, ProtectedError):
        return Response(
            {"detail": "This item is still in use and cannot be deleted. Unpublish or deactivate it instead.",
             "code": "in_use"},
            status=status.HTTP_409_CONFLICT,
        )

    response = drf_exception_handler(exc, context)
    if response is not None and isinstance(response.data, dict) and "detail" in response.data:
        codes = exc.get_codes() if hasattr(exc, "get_codes") else None
        if isinstance(codes, str):
            response.data["code"] = codes
    return response
