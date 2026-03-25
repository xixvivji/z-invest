from __future__ import annotations

from pathlib import Path

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

from ai.env import AI_ENV_FILE

STT_DIR = Path(__file__).resolve().parent


class Settings(BaseSettings):
    uploads_dir: str = str(STT_DIR / "uploads")
    output_dir: str = str(STT_DIR / "output")
    max_upload_size_mb: int = 200
    whisper_model_size: str = "small"
    whisper_device: str = "cpu"
    whisper_compute_type: str = "int8"
    whisper_language: str | None = None
    openai_api_key: str | None = None
    openai_base_url: str | None = None
    openai_model: str = "gpt-4o-mini"
    stt_openai_model: str | None = None
    llm_timeout_sec: int = 60

    @field_validator("uploads_dir", "output_dir", mode="before")
    @classmethod
    def resolve_runtime_dirs(cls, value: str | Path) -> str:
        path = Path(value)
        if not path.is_absolute():
            path = STT_DIR / path
        return str(path)

    model_config = SettingsConfigDict(
        env_file=str(AI_ENV_FILE),
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )


settings = Settings()
