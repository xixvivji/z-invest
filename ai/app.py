from __future__ import annotations

from fastapi import FastAPI

from ai.news import router as news_router
from ai.stt import router as stt_router


def create_app() -> FastAPI:
    app = FastAPI(title="AI Services", version="0.1.0")
    app.include_router(stt_router)
    app.include_router(news_router)

    @app.get("/health")
    def health_check() -> dict[str, str]:
        return {"status": "ok"}

    return app
