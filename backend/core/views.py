import logging

from django.db import connection
from django.db.utils import OperationalError
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

logger = logging.getLogger(__name__)


@api_view(["GET"])
@permission_classes([AllowAny])
@throttle_classes([])
def health(request):
    """
    Liveness check used by the frontend in development and by the hosting
    platform in production. Reports whether the database is reachable,
    without revealing any connection details.
    """
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
        database = "ok"
    except OperationalError:
        logger.exception("Health check could not reach the database")
        database = "unavailable"

    healthy = database == "ok"
    return Response(
        {"status": "ok" if healthy else "degraded", "database": database},
        status=200 if healthy else 503,
    )
