from fastapi import FastAPI

from app.api.routes.transcribe import router as transcribe_router
from app.core.config import settings


app = FastAPI(title=settings.app_name, version="0.1.0")
app.include_router(transcribe_router, prefix="/api")


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}
