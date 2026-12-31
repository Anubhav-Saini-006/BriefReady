"""Unit tests for evidence verification and backend validation rules."""

from app.services.validator import validate_and_normalize_analysis
from app.utils.text_utils import find_exact_evidence


def test_find_exact_evidence_handles_whitespace_and_case():
    original = "Build an ecommerce   website\nfor my Clothing Brand. It must be mobile friendly."
    matched = find_exact_evidence(original, '"ecommerce website"')
    assert matched == "ecommerce   website"

    matched_case = find_exact_evidence(original, "clothing brand")
    assert matched_case == "Clothing Brand"


def test_find_exact_evidence_rejects_fabricated_quotes():
    original = "I need a portfolio website to showcase my photography."
    assert find_exact_evidence(original, "payment gateway") is None
    assert find_exact_evidence(original, "...") is None


def test_validator_strips_unverified_confirmed_and_downgrades_unverified_unclear():
    original = "Build an ecommerce website for my clothing brand."
    raw = {
        "project_summary": "Clothing ecommerce site.",
        "confirmed_requirements": [
            {
                "title": "Ecommerce website",
                "description": "An ecommerce website is requested.",
                "evidence": "ecommerce website",
                "category": "deliverable",
            },
            {
                "title": "Stripe checkout",
                "description": "Hallucinated payment gateway.",
                "evidence": "Stripe checkout",
                "category": "feature",
            },
        ],
        "unclear_requirements": [
            {
                "title": "Vague timeline",
                "evidence": "not in text",
                "reason": "Timeline is not specified.",
                "question": "When do you need this launched?",
                "kind": "ambiguity",
            }
        ],
        "missing_information": [],
        "deliverables": [
            {"title": "Ecommerce website", "status": "confirmed"},
            {"title": "Number of pages", "status": "to_be_confirmed"},
        ],
        "client_questions": [
            {
                "question": "What is your target launch date?",
                "priority": "medium",
                "related_to": "Deadline",
            },
            {
                "question": "Do you need online payment processing?",
                "priority": "high",
                "related_to": "Payments",
            },
        ],
        "brief": {
            "overview": "Ecommerce website for clothing brand.",
            "confirmed_scope": ["Ecommerce website for clothing brand"],
            "constraints_and_responsibilities": ["Deadline: To be confirmed"],
            "open_decisions": ["Online payment processing", "Target launch date"],
        },
    }

    result = validate_and_normalize_analysis(raw, original, "test-model")

    assert len(result.confirmed_requirements) == 1
    assert result.confirmed_requirements[0].title == "Ecommerce website"
    assert len(result.unclear_requirements) == 0
    assert len(result.missing_information) == 1
    assert result.missing_information[0].title == "Vague timeline"
    assert len(result.validation_warnings) == 2
    # High priority questions must sort before medium priority
    assert result.client_questions[0].priority == "high"
