"""FastAPI-ready stock news package."""

from .router import router
from .service import NewsService, NewsSettings, get_news_service

__all__ = ["NewsService", "NewsSettings", "get_news_service", "router"]
