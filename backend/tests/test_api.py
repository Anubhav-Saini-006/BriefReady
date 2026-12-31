"""API endpoint tests covering validation, security headers, rate limiting, and error handling."""

from unittest.mock import patch

from fastapi.testclient import TestClient
import pytest

from app.config import Settings, get_settings
from app.main import app
from app.services.groq_client import AnalyzerServiceError
from app.utils.rate_limiter import rate_limiter

client = TestClient(app)


@pytest.fixture(autouse=True)
def reset_rate_limiter():
    """Keep rate limiter state isolated across tests."""
    rate_limiter.reset()
    yield
    rate_limiter.reset()


def _override_settings(key: str = "gsk_test_key", rate_limit_requests: int = 20):
    return Settings(
        groq_api_key=key,
        groq_model="openai/gpt-oss-120b",
        min_request_chars=10,
        max_request_chars=10000,
        rate_limit_requests=rate_limit_requests,
        rate_limit_window_seconds=60,
    )


def test_health_endpoint_and_security_headers():
    app.dependency_overrides[get_settings] = lambda: _override_settings("")
    try:
        res = client.get("/api/health")
        assert res.status_code == 200
        body = res.json()
        assert body["status"] == "ok"
        assert body["groq_configured"] is False
        assert res.headers.get("x-content-type-options") == "nosniff"
        assert res.headers.get("x-frame-options") == "DENY"
        assert res.headers.get("referrer-policy") == "strict-origin-when-cross-origin"
    finally:
        app.dependency_overrides.clear()


def test_analyze_rejects_empty_and_short_requests():
    app.dependency_overrides[get_settings] = lambda: _override_settings()
    try:
        empty_res = client.post("/api/analyze", json={"project_request": "   "})
        assert empty_res.status_code == 400

        short_res = client.post("/api/analyze", json={"project_request": "website"})
        assert short_res.status_code == 400

        long_res = client.post("/api/analyze", json={"project_request": "a" * 10001})
        assert long_res.status_code == 400

        huge_res = client.post("/api/analyze", json={"project_request": "a" * 50001})
        assert huge_res.status_code == 422
    finally:
        app.dependency_overrides.clear()


def test_analyze_handles_groq_failure_gracefully():
    app.dependency_overrides[get_settings] = lambda: _override_settings("")
    try:
        res = client.post(
            "/api/analyze",
            json={"project_request": "Build a modern website quickly."},
        )
        assert res.status_code == 503
        assert "GROQ_API_KEY" in res.json()["detail"]
    finally:
        app.dependency_overrides.clear()


def test_analyze_validates_and_returns_structured_output():
    app.dependency_overrides[get_settings] = lambda: _override_settings()
    sample_request = "Build a modern website quickly."
    mocked_llm_json = {
        "project_summary": "A website build with undefined style and timeline.",
        "confirmed_requirements": [
            {
                "title": "Website build",
                "description": "Client requested a website.",
                "evidence": "website",
                "category": "deliverable",
            }
        ],
        "unclear_requirements": [
            {
                "title": "Modern design",
                "evidence": "modern",
                "reason": "'Modern' is subjective without style references.",
                "question": "Do you have reference websites or visual style preferences?",
                "kind": "ambiguity",
            },
            {
                "title": "Quickly timeline",
                "evidence": "quickly",
                "reason": "'Quickly' does not specify an actual target date.",
                "question": "What is your exact target launch date?",
                "kind": "ambiguity",
            },
        ],
        "missing_information": [
            {
                "title": "Number of pages",
                "reason": "Scope depends on how many pages are needed.",
                "question": "How many pages does the website need?",
            }
        ],
        "deliverables": [
            {"title": "Website", "status": "confirmed"},
            {"title": "Target launch date", "status": "to_be_confirmed"},
        ],
        "client_questions": [
            {
                "question": "What is your exact target launch date?",
                "priority": "high",
                "related_to": "Quickly timeline",
            },
            {
                "question": "Do you have reference websites or visual style preferences?",
                "priority": "medium",
                "related_to": "Modern design",
            },
        ],
        "brief": {
            "overview": "Website build requested; visual direction and timeline need confirmation.",
            "confirmed_scope": ["Website build"],
            "constraints_and_responsibilities": ["Deadline: To be confirmed"],
            "open_decisions": ["Modern design definition", "Target launch date", "Number of pages"],
        },
    }

    try:
        with patch("app.services.analyzer.call_groq_analysis", return_value=mocked_llm_json):
            res = client.post("/api/analyze", json={"project_request": sample_request})
        assert res.status_code == 200
        assert res.headers.get("cache-control") == "no-store"
        body = res.json()
        assert body["original_request"] == sample_request
        assert body["confirmed_requirements"][0]["evidence"] == "website"
        assert len(body["unclear_requirements"]) == 2
        assert body["client_questions"][0]["priority"] == "high"
    finally:
        app.dependency_overrides.clear()


def test_analyze_propagates_groq_service_error():
    app.dependency_overrides[get_settings] = lambda: _override_settings()
    try:
        with patch(
            "app.services.analyzer.call_groq_analysis",
            side_effect=AnalyzerServiceError("Invalid API key.", status_code=502),
        ):
            res = client.post(
                "/api/analyze",
                json={"project_request": "Build an ecommerce website for my clothing brand."},
            )
        assert res.status_code == 502
        assert res.json()["detail"] == "Invalid API key."
    finally:
        app.dependency_overrides.clear()


def test_analyze_enforces_rate_limit():
    app.dependency_overrides[get_settings] = lambda: _override_settings(rate_limit_requests=2)
    try:
        with patch("app.services.analyzer.call_groq_analysis", return_value={"brief": {"overview": "ok"}}):
            r1 = client.post("/api/analyze", json={"project_request": "Build a modern website."})
            r2 = client.post("/api/analyze", json={"project_request": "Build a modern website."})
            r3 = client.post("/api/analyze", json={"project_request": "Build a modern website."})

        assert r1.status_code == 200
        assert r2.status_code == 200
        assert r3.status_code == 429
        assert r3.headers.get("retry-after") is not None
    finally:
        app.dependency_overrides.clear()
