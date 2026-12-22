from fastapi import APIRouter

from app.ai_adapter import ai_adapter
from app.config import settings
from app.schemas import HealthResponse

router = APIRouter(prefix="/api/v1", tags=["health"])


@router.get("/health", response_model=HealthResponse)
def health_check() -> HealthResponse:
    ollama_ok, active_model = ai_adapter.check_ollama()
    if settings.ai_mode == "mock":
        active_provider = "mock:egyptian-tutor-v1"
    elif ollama_ok:
        active_provider = f"ollama:{active_model}"
    else:
        active_provider = "mock:egyptian-tutor-v1 (auto-fallback)"

    return HealthResponse(
        status="ok",
        app_version=settings.app_version,
        database_backend="postgresql+pgvector" if settings.is_postgres else "sqlite-dev",
        pgvector_enabled=settings.is_postgres,
        ai_mode_configured=settings.ai_mode,
        ai_provider_active=active_provider,
        ollama_available=ollama_ok,
        ollama_model=active_model,
    )
