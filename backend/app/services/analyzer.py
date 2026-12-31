"""High-level analysis orchestration combining validation, Groq call, and response checks."""

from app.config import Settings
from app.schemas.analysis import AnalyzeResponse
from app.services.groq_client import AnalyzerServiceError, call_groq_analysis
from app.services.validator import validate_and_normalize_analysis


def analyze_project_request(raw_request: str, settings: Settings) -> AnalyzeResponse:
    """Validate input boundaries, run Groq analysis, and verify evidence."""
    cleaned_request = (raw_request or "").strip()

    if not cleaned_request:
        raise AnalyzerServiceError(
            "Please paste a project request before analyzing.",
            status_code=400,
        )

    if len(cleaned_request) < settings.min_request_chars:
        raise AnalyzerServiceError(
            f"Project request is too short (minimum {settings.min_request_chars} characters). Please provide a bit more context.",
            status_code=400,
        )

    if len(cleaned_request) > settings.max_request_chars:
        raise AnalyzerServiceError(
            f"Project request exceeds the {settings.max_request_chars:,}-character limit.",
            status_code=400,
        )

    raw_analysis = call_groq_analysis(cleaned_request, settings)

    try:
        return validate_and_normalize_analysis(
            raw_data=raw_analysis,
            original_request=cleaned_request,
            model_used=settings.groq_model.strip(),
        )
    except ValueError as exc:
        raise AnalyzerServiceError(
            "The AI response structure could not be validated. Please try analyzing again.",
            status_code=502,
        ) from exc
