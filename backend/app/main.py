"""BriefReady FastAPI application entry point."""

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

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

    @app.middleware("http")
    async def add_security_headers(request: Request, call_next):
        response = await call_next(request)
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("X-Frame-Options", "DENY")
        response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
        return response

    @app.exception_handler(Exception)
    async def unhandled_exception_handler(request: Request, exc: Exception) -> JSONResponse:
        """Prevent internal stack traces or environment details from leaking to clients."""
        return JSONResponse(
            status_code=500,
            content={"detail": "An unexpected internal server error occurred. Please try again."},
        )

    @app.get("/", tags=["health"])
    def root() -> dict[str, str]:
        """Friendly root endpoint for platform probes."""
        return {"service": "BriefReady API", "health": "/api/health"}

    app.include_router(health_router)
    app.include_router(analyze_router)

    return app


app = create_app()
