import logging

logger = logging.getLogger(__name__)

from rest_framework.decorators import api_view, throttle_classes
from rest_framework.response import Response
from rest_framework import status

from .serializers import AnalyzeRequestSerializer
from .throttles import GlobalAnalysisThrottle
from .services.gemini_service import (
    analyze_project_request,
    GeminiAnalysisError,
)


@api_view(["GET"])
def health_check(request):
    return Response({
        "success": True,
        "message": "BriefReady API is running!",
        "application": "BriefReady",
        "version": "1.0.0",
    })


@api_view(["POST"])
@throttle_classes([GlobalAnalysisThrottle])
def analyze_request(request):
    serializer = AnalyzeRequestSerializer(data=request.data)

    if not serializer.is_valid():
        return Response(
            {
                "success": False,
                "errors": serializer.errors,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    request_text = serializer.validated_data["request_text"]

    try:
        analysis = analyze_project_request(request_text)

        return Response(
            {
                "success": True,
                "message": "Project request analyzed successfully.",
                "original_request": request_text,
                "analysis": analysis,
            },
            status=status.HTTP_200_OK,
        )

    except GeminiAnalysisError as error:
        return Response(
            {
                "success": False,
                "message": str(error),
            },
            status=status.HTTP_502_BAD_GATEWAY,
        )

    except Exception:
        logger.exception("Unexpected error during project analysis")

        return Response(
            {
                "success": False,
                "message": "An unexpected error occurred during analysis.",
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )