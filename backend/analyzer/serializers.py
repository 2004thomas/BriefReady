
from rest_framework import serializers


class AnalyzeRequestSerializer(serializers.Serializer):
    request_text = serializers.CharField(
        required=True,
        allow_blank=False,
        trim_whitespace=True,
        max_length=12000,
        error_messages={
            "required": "Please enter a project request.",
            "blank": "Project request cannot be empty.",
            "max_length": "Project request must not exceed 12,000 characters."
        }
    )

    def validate_request_text(self, value):
        if len(value.strip()) < 20:
            raise serializers.ValidationError(
                "Please provide a more detailed project request (at least 20 characters)."
            )

        return value.strip()
