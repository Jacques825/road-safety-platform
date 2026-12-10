from rest_framework.response import Response
from rest_framework.views import APIView

from .services import build_summary


class ProgressSummaryView(APIView):
    """Everything the learner dashboard and progress page need, in one request."""

    def get(self, request):
        return Response(build_summary(request))
