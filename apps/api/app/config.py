from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_name: str = "Ron Educational Companion API"
    app_version: str = "0.1.0-prototype"
    database_url: str = "sqlite:///./ron_prototype.db"
    ai_mode: str = "auto"  # auto | ollama | mock
    ollama_base_url: str = "http://localhost:11434"
    ollama_model: str = "qwen2.5:7b"
    ollama_timeout_seconds: float = 25.0
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000"
    embedding_dim: int = 64

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    @property
    def is_postgres(self) -> bool:
        return self.database_url.startswith("postgresql")


settings = Settings()
