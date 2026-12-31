"""Groq API client wrapper with safe error mapping and limited JSON retry."""

import json
import re
from typing import Any, Dict

from groq import (
    APIConnectionError,
    APIStatusError,
    APITimeoutError,
    AuthenticationError,
    Groq,
    RateLimitError,
)

from app.config import Settings
from app.prompts.brief_prompt import build_analysis_messages


class AnalyzerServiceError(Exception):
    """Domain error carrying an HTTP status code and safe user-facing message."""

    def __init__(self, message: str, status_code: int = 502) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code


def _extract_json_object(raw_text: str) -> Dict[str, Any]:
    """Parse JSON safely, stripping optional markdown fences if present."""
    cleaned = raw_text.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
        cleaned = re.sub(r"\s*```$", "", cleaned)
    parsed = json.loads(cleaned)
    if not isinstance(parsed, dict):
        raise ValueError("Model response JSON root must be an object.")
    return parsed


def call_groq_analysis(project_request: str, settings: Settings) -> Dict[str, Any]:
    """Send project_request to Groq and return parsed JSON analysis.

    Retries once if the model returns malformed JSON.
    """
    if not settings.is_groq_configured:
        raise AnalyzerServiceError(
            "Groq API key is not configured on the backend. Add GROQ_API_KEY to backend/.env and restart the server.",
            status_code=503,
        )

    messages = build_analysis_messages(project_request)
    last_parse_error: Exception | None = None

    with Groq(
        api_key=settings.groq_api_key.strip(),
        timeout=float(settings.groq_timeout_seconds),
    ) as client:
        for attempt in range(2):
            try:
                completion = client.chat.completions.create(
                    model=settings.groq_model.strip(),
                    messages=messages,  # type: ignore[arg-type]
                    temperature=0.1,
                    max_tokens=2800,
                    response_format={"type": "json_object"},
                )
            except AuthenticationError:
                raise AnalyzerServiceError(
                    "The configured Groq API key was rejected. Please verify GROQ_API_KEY in backend/.env.",
                    status_code=502,
                )
            except RateLimitError:
                raise AnalyzerServiceError(
                    "The Groq AI service is temporarily rate-limited. Please wait a moment and try again.",
                    status_code=429,
                )
            except APITimeoutError:
                raise AnalyzerServiceError(
                    "The AI analysis request timed out. Please try again.",
                    status_code=504,
                )
            except APIConnectionError:
                raise AnalyzerServiceError(
                    "Unable to connect to the Groq AI service. Check network connectivity and try again.",
                    status_code=503,
                )
            except APIStatusError as exc:
                status = getattr(exc, "status_code", 502) or 502
                if status in (400, 404):
                    raise AnalyzerServiceError(
                        f"The configured Groq model '{settings.groq_model}' could not process this request. Verify GROQ_MODEL in backend/.env.",
                        status_code=502,
                    )
                raise AnalyzerServiceError(
                    "The AI service returned an unexpected error. Please try again shortly.",
                    status_code=502,
                )
            except Exception:
                raise AnalyzerServiceError(
                    "An unexpected error occurred while contacting the AI service.",
                    status_code=502,
                )

            content = ""
            if completion.choices and completion.choices[0].message:
                content = completion.choices[0].message.content or ""

            try:
                return _extract_json_object(content)
            except (json.JSONDecodeError, ValueError) as exc:
                last_parse_error = exc
                if attempt == 0:
                    messages = messages + [
                        {"role": "assistant", "content": content},
                        {
                            "role": "user",
                            "content": "Your previous output was not valid JSON. Return ONLY a single valid JSON object matching the required schema.",
                        },
                    ]

    raise AnalyzerServiceError(
        "The AI returned an invalid response format and could not be verified. Please retry your analysis.",
        status_code=502,
    ) from last_parse_error
