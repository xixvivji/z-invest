from __future__ import annotations

import logging

from fastapi import FastAPI

from ai.news import router as news_router
from ai.reports import router as reports_router
from ai.stt import router as stt_router


def _configure_logging() -> None:
    root_logger = logging.getLogger()
    if not root_logger.handlers:
        logging.basicConfig(
            level=logging.INFO,
            format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
        )
    root_logger.setLevel(logging.INFO)
    logging.getLogger("ai").setLevel(logging.INFO)


def create_app() -> FastAPI:
    _configure_logging()
    app = FastAPI(title="AI Services", version="0.1.0")
    app.include_router(stt_router)
    app.include_router(news_router)
    app.include_router(reports_router)

    @app.get("/health")
    def health_check() -> dict[str, str]:
        return {"status": "ok"}

    return app
