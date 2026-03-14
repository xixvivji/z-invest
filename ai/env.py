from __future__ import annotations

from functools import lru_cache
import os
from pathlib import Path

from dotenv import load_dotenv

AI_DIR = Path(__file__).resolve().parent
AI_ENV_FILE = AI_DIR / ".env"


@lru_cache(maxsize=1)
def load_ai_env() -> Path:
    env_override = os.getenv("AI_ENV_FILE", "").strip()
    env_file = Path(env_override).resolve() if env_override else AI_ENV_FILE
    load_dotenv(dotenv_path=env_file)
    return env_file


def resolve_ai_path(raw_path: str | None, default: str | Path) -> Path:
    if raw_path:
        path = Path(raw_path)
    else:
        path = Path(default)

    if path.is_absolute():
        return path

    return (AI_DIR / path).resolve()
