"""Health check route."""

from fastapi import APIRouter, Depends

from app.config import Settings, get_settings
from app.schemas.analysis import HealthResponse

router = APIRouter(prefix="/api", tags=["health"])


@router.get("/health", response_model=HealthResponse)
def health_check(settings: Settings = Depends(get_settings)) -> HealthResponse:
    """Return service availability and whether Groq credentials are configured."""
    return HealthResponse(
        status="ok",
        groq_configured=settings.is_groq_configured,
        model=settings.groq_model,
    )
