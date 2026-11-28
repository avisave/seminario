from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    """Configuración del microservicio de IA (variables con prefijo IA_)."""

    app_name: str = "Servicio de IA para análisis de audio"
    app_version: str = "0.1.0"

    modelo: str = "facebook/wav2vec2-large-xlsr-53-spanish"
    auto_descargar: bool = False
    max_audio_bytes: int = 25 * 1024 * 1024

    sample_rate: int = 16000
    mfcc_n: int = 13
    pausa_umbral_db: float = -35.0
    pausa_min_seg: float = 0.25

    model_config = SettingsConfigDict(
        env_prefix="IA_",
        env_file=BASE_DIR / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
