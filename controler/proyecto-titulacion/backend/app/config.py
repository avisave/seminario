from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    """Configuración del backend, leída desde variables de entorno o .env."""

    app_name: str = "Sistema de Detección de Dificultades"
    app_version: str = "1.0.0"

    database_url: str = "postgresql+psycopg2://postgres:1414@localhost:5432/seminario"
    db_schema: str = "clinico"

    mongo_url: str = "mongodb://localhost:27017"
    mongo_db: str = "seminario_audio"

    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    max_audio_bytes: int = 25 * 1024 * 1024

    # Integración de IA (valores por defecto seguros; no modifica lo anterior).
    ia_service_url: str = "http://127.0.0.1:8001"
    ia_timeout_s: float = 45.0
    ia_modelo_dir: str = ""
    analisis_modo: str = "modelo"

    model_config = SettingsConfigDict(
        env_file=BASE_DIR / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origin_list(self) -> list[str]:
        return [origen.strip() for origen in self.cors_origins.split(",") if origen.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
