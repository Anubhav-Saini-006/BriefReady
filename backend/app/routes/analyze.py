"""Project request analysis route."""

from fastapi import APIRouter, Depends, HTTPException, Request, Response

from app.config import Settings, get_settings
from app.schemas.analysis import AnalyzeRequest, AnalyzeResponse
from app.services.analyzer import analyze_project_request
from app.services.groq_client import AnalyzerServiceError
from app.utils.rate_limiter import extract_client_ip, rate_limiter

router = APIRouter(prefix="/api", tags=["analysis"])


@router.post("/analyze", response_model=AnalyzeResponse)
def analyze_endpoint(
    request: Request,
    response: Response,
    payload: AnalyzeRequest,
    settings: Settings = Depends(get_settings),
) -> AnalyzeResponse:
    """Analyze one pasted project request and return a verified structured brief."""
    client_ip = extract_client_ip(request)
    rate_limiter.check(
        key=client_ip,
        max_requests=settings.rate_limit_requests,
        window_seconds=settings.rate_limit_window_seconds,
    )
    response.headers["Cache-Control"] = "no-store"

    try:
        return analyze_project_request(payload.project_request, settings)
    except AnalyzerServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
