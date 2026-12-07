
from analyzer.services.validation import (
    validate_analysis,
    EvidenceValidationError
)


original_request = (
    "Build a modern website with a homepage and contact form."
)

# Test 1: Genuine evidence
valid_result = {
    "requirements": [
        {
            "title": "Homepage",
            "status": "confirmed",
            "evidence": "homepage"
        },
        {
            "title": "Contact form",
            "status": "confirmed",
            "evidence": "contact form"
        }
    ]
}

# Test 2: Fabricated evidence
invalid_result = {
    "requirements": [
        {
            "title": "Online payment",
            "status": "confirmed",
            "evidence": "online payment system"
        }
    ]
}

try:
    validate_analysis(valid_result, original_request)
    print("Test 1 PASSED: Genuine evidence accepted.")

except EvidenceValidationError as error:
    print("Test 1 FAILED:", error)


try:
    validate_analysis(invalid_result, original_request)
    print("Test 2 FAILED: Fabricated evidence was accepted.")

except EvidenceValidationError:
    print("Test 2 PASSED: Fabricated evidence rejected.")
