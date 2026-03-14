from __future__ import annotations

import json
import os
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from typing import Any

import requests
from openai import OpenAI

from ai.env import load_ai_env, resolve_ai_path

from .cache import NewsCache
from .prompt import ALLOWED_SENTIMENTS, JSON_ONLY_INSTRUCTIONS, build_news_analysis_prompt, extract_json_block

class NewsServiceError(RuntimeError):
    """Base error for the news service."""


class NewsConfigurationError(NewsServiceError):
    """Raised when required environment variables are missing."""


class NewsUpstreamError(NewsServiceError):
    """Raised when an upstream API call fails."""


def _load_environment() -> None:
    load_ai_env()


def _resolve_db_path(raw_path: str | None) -> Path:
    return resolve_ai_path(raw_path, default=Path("news") / "stock_news_cache.db")


def _require_env(name: str) -> str:
    value = os.getenv(name, "").strip()
    if not value:
        raise NewsConfigurationError(f"{name} 환경 변수가 필요합니다.")
    return value


def _read_int_env(name: str, default: int) -> int:
    value = os.getenv(name)
    if value is None or value == "":
        return default

    try:
        return int(value)
    except ValueError as exc:
        raise NewsConfigurationError(f"{name} 값은 정수여야 합니다.") from exc


@dataclass(frozen=True, slots=True)
class NewsSettings:
    openai_api_key: str
    naver_client_id: str
    naver_client_secret: str
    openai_model: str
    cache_ttl_minutes: int
    naver_display: int
    recent_days: int
    db_path: Path

    @classmethod
    def from_env(cls) -> "NewsSettings":
        _load_environment()
        return cls(
            openai_api_key=_require_env("OPENAI_API_KEY"),
            naver_client_id=_require_env("NAVER_CLIENT_ID"),
            naver_client_secret=_require_env("NAVER_CLIENT_SECRET"),
            openai_model=os.getenv("OPENAI_MODEL", "gpt-4o-mini").strip() or "gpt-4o-mini",
            cache_ttl_minutes=_read_int_env("NEWS_CACHE_TTL_MINUTES", 30),
            naver_display=_read_int_env("NEWS_NAVER_DISPLAY", 20),
            recent_days=_read_int_env("NEWS_RECENT_DAYS", 7),
            db_path=_resolve_db_path(os.getenv("NEWS_CACHE_DB_PATH")),
        )


class NewsService:
    def __init__(self, settings: NewsSettings | None = None) -> None:
        self.settings = settings or NewsSettings.from_env()
        self.client = OpenAI(api_key=self.settings.openai_api_key)
        self.cache = NewsCache(self.settings.db_path)

    def fetch_naver_news(self, stock_name: str, display: int | None = None) -> list[dict[str, Any]]:
        url = "https://openapi.naver.com/v1/search/news.json"
        headers = {
            "X-Naver-Client-Id": self.settings.naver_client_id,
            "X-Naver-Client-Secret": self.settings.naver_client_secret,
        }
        params = {
            "query": stock_name,
            "display": display or self.settings.naver_display,
            "start": 1,
            "sort": "date",
        }

        try:
            response = requests.get(url, headers=headers, params=params, timeout=15)
            response.raise_for_status()
        except requests.RequestException as exc:
            raise NewsUpstreamError("네이버 뉴스 조회에 실패했습니다.") from exc

        return response.json().get("items", [])

    def analyze_news_with_llm(
        self,
        stock_name: str,
        candidates: list[dict[str, Any]],
    ) -> dict[str, Any]:
        if not candidates:
            return {"stock": stock_name, "news": []}

        prompt = build_news_analysis_prompt(
            stock_name=stock_name,
            candidates=candidates,
            recent_days=self.settings.recent_days,
        )

        try:
            response = self.client.responses.create(
                model=self.settings.openai_model,
                input=prompt,
                instructions=JSON_ONLY_INSTRUCTIONS,
            )
            raw_text = response.output_text or ""
            payload = json.loads(extract_json_block(raw_text))
        except Exception as exc:
            raise NewsUpstreamError("OpenAI 뉴스 요약에 실패했습니다.") from exc

        news_items = []
        for item in payload.get("news", [])[:3]:
            sentiment = str(item.get("sentiment", "중립"))
            if sentiment not in ALLOWED_SENTIMENTS:
                sentiment = "중립"

            news_items.append(
                {
                    "title": str(item.get("title", "")),
                    "summary": str(item.get("summary", "")),
                    "sentiment": sentiment,
                    "url": str(item.get("url", "")),
                    "time": str(item.get("time", "")),
                }
            )

        return {"stock": stock_name, "news": news_items}

    def get_news_for_front(self, stock_name: str, force_refresh: bool = False) -> dict[str, Any]:
        stock_name = stock_name.strip()
        if not stock_name:
            raise ValueError("stock 값은 비어 있을 수 없습니다.")

        if not force_refresh:
            cached = self.cache.load_cache(stock_name, ttl_minutes=self.settings.cache_ttl_minutes)
            if cached is not None:
                return cached

        items = self.fetch_naver_news(stock_name=stock_name)
        self.cache.save_raw_news(stock_name=stock_name, items=items)

        candidates = self.cache.get_recent_candidates(
            stock_name=stock_name,
            days=self.settings.recent_days,
            limit=self.settings.naver_display,
        )
        result = self.analyze_news_with_llm(stock_name=stock_name, candidates=candidates)
        self.cache.save_cache(stock_name=stock_name, result=result)
        return result


@lru_cache(maxsize=1)
def get_news_service() -> NewsService:
    return NewsService()
