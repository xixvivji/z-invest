from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    app_name: str = "STT Service"
    uploads_dir: str = str(BASE_DIR / "uploads")
    output_dir: str = str(BASE_DIR / "output")
    max_upload_size_mb: int = 200
    whisper_model_size: str = "small"
    whisper_device: str = "auto"
    whisper_compute_type: str = "int8"
    whisper_language: str | None = None
    openai_api_key: str | None = None
    openai_model: str = "gpt-4.1-mini"
    llm_timeout_sec: int = 20

    model_config = SettingsConfigDict(
        env_file=str(BASE_DIR / ".env"),
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )


settings = Settings()
