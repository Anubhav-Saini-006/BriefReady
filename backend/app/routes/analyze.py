"""Project request analysis route."""

from fastapi import APIRouter, Depends, HTTPException

from app.config import Settings, get_settings
from app.schemas.analysis import AnalyzeRequest, AnalyzeResponse
from app.services.analyzer import analyze_project_request
from app.services.groq_client import AnalyzerServiceError

router = APIRouter(prefix="/api", tags=["analysis"])


@router.post("/analyze", response_model=AnalyzeResponse)
def analyze_endpoint(
    payload: AnalyzeRequest,
    settings: Settings = Depends(get_settings),
) -> AnalyzeResponse:
    """Analyze one pasted project request and return a verified structured brief."""
    try:
        return analyze_project_request(payload.project_request, settings)
    except AnalyzerServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
