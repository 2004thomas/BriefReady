
import re


class EvidenceValidationError(Exception):
    """Raised when AI-generated analysis fails validation."""


def normalize_text(text):
    return re.sub(r"\s+", " ", text).strip().casefold()


def validate_string(value, field_name):
    if not isinstance(value, str) or not value.strip():
        raise EvidenceValidationError(
            f"{field_name} must be a non-empty string."
        )


def validate_string_list(value, field_name):
    if not isinstance(value, list):
        raise EvidenceValidationError(
            f"{field_name} must be a list."
        )

    for index, item in enumerate(value):
        validate_string(item, f"{field_name}[{index}]")


def validate_object_list(value, field_name, required_fields):
    if not isinstance(value, list):
        raise EvidenceValidationError(
            f"{field_name} must be a list."
        )

    for index, item in enumerate(value):
        if not isinstance(item, dict):
            raise EvidenceValidationError(
                f"{field_name}[{index}] must be an object."
            )

        for field in required_fields:
            if field not in item:
                raise EvidenceValidationError(
                    f"{field_name}[{index}] is missing '{field}'."
                )

            validate_string(
                item[field],
                f"{field_name}[{index}].{field}"
            )


def validate_analysis(result, original_request):

    if not isinstance(result, dict):
        raise EvidenceValidationError(
            "Analysis response must be an object."
        )

    # 1. Validate requirements
    requirements = result.get("requirements")

    validate_object_list(
        requirements,
        "requirements",
        ["title", "category", "status", "evidence", "explanation"]
    )

    allowed_statuses = {"confirmed", "unclear"}
    normalized_request = normalize_text(original_request)

    for index, requirement in enumerate(requirements):

        status = requirement["status"].strip().casefold()
        requirement["status"] = status

        if status not in allowed_statuses:
            raise EvidenceValidationError(
                f"Requirement {index + 1} has an invalid status."
            )

        evidence = normalize_text(requirement["evidence"])

        if evidence not in normalized_request:
            raise EvidenceValidationError(
                f"Requirement {index + 1} contains evidence "
                "not found in the original request."
            )

    # 2. Validate ambiguous items
    validate_object_list(
        result.get("ambiguous_items"),
        "ambiguous_items",
        ["phrase", "reason", "question"]
    )

    # 3. Validate missing decisions
    validate_object_list(
        result.get("missing_decisions"),
        "missing_decisions",
        ["decision", "reason", "question"]
    )

    # 4. Validate draft brief
    draft = result.get("draft_brief")

    if not isinstance(draft, dict):
        raise EvidenceValidationError(
            "draft_brief must be an object."
        )

    required_brief_fields = [
        "project_overview",
        "objectives",
        "confirmed_scope",
        "scope_to_confirm",
        "deliverables",
        "proposed_deliverables",
        "timeline",
        "constraints"
    ]

    for field in required_brief_fields:
        if field not in draft:
            raise EvidenceValidationError(
                f"draft_brief is missing '{field}'."
            )

    validate_string(draft["project_overview"], "project_overview")
    validate_string(draft["timeline"], "timeline")

    for field in [
        "objectives",
        "confirmed_scope",
        "scope_to_confirm",
        "deliverables",
        "proposed_deliverables",
        "constraints"
    ]:
        validate_string_list(draft[field], f"draft_brief.{field}")

    # 5. Validate checklist
    validate_string_list(
        result.get("checklist"),
        "checklist"
    )

    # 6. Validate client questions
    questions = result.get("client_questions")

    validate_object_list(
        questions,
        "client_questions",
        ["question", "priority", "reason"]
    )

    allowed_priorities = {"high", "medium", "low"}

    for index, question in enumerate(questions):
        priority = question["priority"].strip().casefold()

        if priority not in allowed_priorities:
            raise EvidenceValidationError(
                f"Client question {index + 1} has an invalid priority."
            )

        question["priority"] = priority.capitalize()

    return True
