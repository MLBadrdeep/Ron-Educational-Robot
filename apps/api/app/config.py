import os
from pydantic_settings import BaseSettings, SettingsConfigDict


def _default_database_url() -> str:
    # Vercel serverless filesystem is read-only except /tmp
    if os.environ.get("VERCEL"):
        return "sqlite:////tmp/ron_prototype.db"
    return "sqlite:///./ron_prototype.db"


def _default_ai_mode() -> str:
    if os.environ.get("VERCEL"):
        return "mock"
    return "auto"


def _default_gemini_api_key() -> str:
    return (
        os.environ.get("GEMINI_API_KEY")
        or os.environ.get("ron_voice")
        or os.environ.get("RON_VOICE")
        or ""
    ).strip()


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_name: str = "Ron Educational Companion API"
    app_version: str = "0.1.0-prototype"
    database_url: str = _default_database_url()
    ai_mode: str = _default_ai_mode()  # auto | ollama | mock
    ollama_base_url: str = "http://localhost:11434"
    ollama_model: str = "qwen2.5:7b"
    ollama_timeout_seconds: float = 25.0
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000"
    embedding_dim: int = 64

    # Gemini Live natural Egyptian Arabic voice (ported from Bakeeza / program_voice)
    gemini_api_key: str = _default_gemini_api_key()
    gemini_live_model: str = "gemini-3.8-live"
    gemini_api_version: str = "v1alpha"
    ron_voice_name: str = "Aoede"
    ron_voice_language: str = "ar"
    audio_input_sample_rate: int = 16000
    audio_output_sample_rate: int = 24000
    live_session_ttl_seconds: int = 1800
    live_new_session_window_seconds: int = 60

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    @property
    def is_postgres(self) -> bool:
        return self.database_url.startswith("postgresql")


settings = Settings()
