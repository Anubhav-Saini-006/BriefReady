"""Application configuration loaded from environment variables."""

from functools import lru_cache
from pathlib import Path
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    """Runtime settings for the BriefReady API."""

    groq_api_key: str = ""
    groq_model: str = "openai/gpt-oss-120b"
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    cors_origin_regex: str = ""
    max_request_chars: int = 10000
    min_request_chars: int = 10
    groq_timeout_seconds: int = 45
    rate_limit_requests: int = 20
    rate_limit_window_seconds: int = 60

    model_config = SettingsConfigDict(
        env_file=str(BACKEND_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origin_list(self) -> List[str]:
        """Parse comma-separated CORS origins and strip trailing slashes."""
        origins = [
            origin.strip().rstrip("/")
            for origin in self.cors_origins.split(",")
            if origin.strip()
        ]
        return origins or ["http://localhost:5173"]

    @property
    def is_groq_configured(self) -> bool:
        """Return True when a non-placeholder Groq API key is present."""
        key = (self.groq_api_key or "").strip()
        return bool(key) and key != "your_groq_api_key_here"


@lru_cache
def get_settings() -> Settings:
    """Return cached settings instance."""
    return Settings()
