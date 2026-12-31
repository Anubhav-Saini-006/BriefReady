"""BriefReady FastAPI application entry point."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.routes.analyze import router as analyze_router
from app.routes.health import router as health_router


def create_app() -> FastAPI:
    """Create and configure the FastAPI application."""
    settings = get_settings()

    app = FastAPI(
        title="BriefReady API",
        description="Transforms vague project requests into evidence-backed, editable project briefs.",
        version="1.0.0",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_origin_regex=settings.cors_origin_regex.strip() or None,
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Content-Type"],
    )

    @app.get("/", tags=["health"])
    def root() -> dict[str, str]:
        """Friendly root endpoint for platform probes."""
        return {"service": "BriefReady API", "health": "/api/health"}

    app.include_router(health_router)
    app.include_router(analyze_router)

    return app


app = create_app()
