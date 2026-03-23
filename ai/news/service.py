from __future__ import annotations

import html
import json
import os
import re
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from typing import Any

import requests
from openai import OpenAI

from ai.env import load_ai_env, resolve_ai_path

from .cache import NewsCache
from .prompt import ALLOWED_SENTIMENTS, JSON_ONLY_INSTRUCTIONS, build_news_analysis_prompt, extract_json_block
from .relevance import rank_relevant_candidates
from .sentiment import FinBertUnavailableError, get_target_sentiment_analyzer


class NewsServiceError(RuntimeError):
    """Base error for the news service."""


class NewsConfigurationError(NewsServiceError):
    """Raised when required environment variables are missing."""


class NewsUpstreamError(NewsServiceError):
    """Raised when an upstream API call fails."""


HANGUL_RE = re.compile(r"[가-힣]")
MULTI_SPACE_RE = re.compile(r"\s+")


def _load_environment() -> None:
    load_ai_env()


def _resolve_db_path(raw_path: str | None) -> Path:
    return resolve_ai_path(raw_path, default=Path("news") / "stock_news_cache.db")


def _require_env(name: str) -> str:
    value = os.getenv(name, "").strip()
    if not value:
        raise NewsConfigurationError(f"{name} environment variable is required.")
    return value


def _read_int_env(name: str, default: int) -> int:
    value = os.getenv(name)
    if value is None or value == "":
        return default

    try:
        return int(value)
    except ValueError as exc:
        raise NewsConfigurationError(f"{name} must be an integer.") from exc


@dataclass(frozen=True, slots=True)
class NewsSettings:
    openai_api_key: str
    openai_base_url: str | None
    naver_client_id: str
    naver_client_secret: str
    openai_model: str
    cache_ttl_minutes: int
    naver_display: int
    recent_days: int
    db_path: Path
    sentiment_model: str

    @classmethod
    def from_env(cls) -> "NewsSettings":
        _load_environment()
        return cls(
            openai_api_key=_require_env("OPENAI_API_KEY"),
            openai_base_url=os.getenv("OPENAI_BASE_URL", "").strip() or None,
            naver_client_id=_require_env("NAVER_CLIENT_ID"),
            naver_client_secret=_require_env("NAVER_CLIENT_SECRET"),
            openai_model=os.getenv("OPENAI_MODEL", "gpt-4o-mini").strip() or "gpt-4o-mini",
            cache_ttl_minutes=_read_int_env("NEWS_CACHE_TTL_MINUTES", 30),
            naver_display=_read_int_env("NEWS_NAVER_DISPLAY", 20),
            recent_days=_read_int_env("NEWS_RECENT_DAYS", 7),
            db_path=_resolve_db_path(os.getenv("NEWS_CACHE_DB_PATH")),
            sentiment_model=os.getenv("NEWS_SENTIMENT_MODEL", "snunlp/KR-FinBert-SC").strip()
            or "snunlp/KR-FinBert-SC",
        )


class NewsService:
    def __init__(self, settings: NewsSettings | None = None) -> None:
        self.settings = settings or NewsSettings.from_env()
        self.client = OpenAI(
            api_key=self.settings.openai_api_key,
            base_url=self.settings.openai_base_url,
        )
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
            raise NewsUpstreamError("Naver news lookup failed.") from exc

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
            raise NewsUpstreamError("OpenAI news summarization failed.") from exc

        news_items = []
        for item in payload.get("news", [])[:3]:
            sentiment = str(item.get("sentiment", "중립"))
            if sentiment not in ALLOWED_SENTIMENTS:
                sentiment = "중립"

            raw_title = str(item.get("title", "")).strip()
            raw_summary = str(item.get("summary", "")).strip()

            candidate = self._match_candidate(
                url=str(item.get("url", "")),
                title=raw_title,
                candidates=candidates,
            )
            if candidate is not None:
                sentiment = self._score_candidate_sentiment(candidate=candidate, fallback=sentiment)
                url = str(candidate.get("url", "")).strip()
                time = str(candidate.get("pub_date_ymd", "")).strip()
            else:
                url = str(item.get("url", "")).strip()
                time = str(item.get("time", "")).strip()

            title = self._normalize_display_title(
                title=raw_title,
                summary=raw_summary,
                stock_name=stock_name,
            )
            summary = self._normalize_summary(
                summary=raw_summary,
                title=title,
                stock_name=stock_name,
            )

            news_items.append(
                {
                    "title": title,
                    "summary": summary,
                    "sentiment": sentiment,
                    "url": url,
                    "time": time,
                }
            )

        return {"stock": stock_name, "news": news_items}

    def get_raw_news(
        self,
        stock_name: str,
        days: int | None = None,
        limit: int = 50,
    ) -> dict[str, Any]:
        stock_name = stock_name.strip()
        if not stock_name:
            raise ValueError("stock must not be empty.")
        if limit < 1:
            raise ValueError("limit must be at least 1.")
        if days is not None and days < 1:
            raise ValueError("days must be at least 1.")

        raw_news = self.cache.get_raw_news(stock_name=stock_name, limit=limit, days=days)
        return {"stock": stock_name, "raw_news": raw_news}

    def _score_candidate_sentiment(self, candidate: dict[str, Any], fallback: str) -> str:
        try:
            analyzer = get_target_sentiment_analyzer(self.settings.sentiment_model)
            return analyzer.analyze_candidate(candidate)
        except FinBertUnavailableError:
            return fallback
        except Exception:
            return fallback

    @staticmethod
    def _match_candidate(
        url: str,
        title: str,
        candidates: list[dict[str, Any]],
    ) -> dict[str, Any] | None:
        normalized_url = url.strip()
        normalized_title = title.strip()

        for candidate in candidates:
            candidate_url = str(candidate.get("url", "")).strip()
            if normalized_url and candidate_url == normalized_url:
                return candidate

        for candidate in candidates:
            candidate_title = str(candidate.get("title", "")).strip()
            if normalized_title and candidate_title == normalized_title:
                return candidate

        return None

    @staticmethod
    def _clean_text(value: str) -> str:
        cleaned = html.unescape(value or "")
        cleaned = re.sub(r"<[^>]+>", " ", cleaned)
        cleaned = MULTI_SPACE_RE.sub(" ", cleaned)
        return cleaned.strip()

    @staticmethod
    def _contains_hangul(text: str) -> bool:
        return bool(HANGUL_RE.search(text or ""))

    def _normalize_display_title(self, title: str, summary: str, stock_name: str) -> str:
        title = self._clean_text(title)
        summary = self._clean_text(summary)

        if self._contains_hangul(title):
            return title

        if self._contains_hangul(summary):
            base = re.split(r"[.!?]", summary, maxsplit=1)[0].strip()
            base = base.removeprefix(stock_name).strip(" -:")
            if len(base) > 26:
                base = base[:26].rstrip() + "..."
            if base:
                return base

        fallback = f"{stock_name} 관련 주요 뉴스"
        return fallback[:26].rstrip() + ("..." if len(fallback) > 26 else "")

    def _normalize_summary(self, summary: str, title: str, stock_name: str) -> str:
        summary = self._clean_text(summary)
        title = self._clean_text(title)

        if self._contains_hangul(summary):
            return summary

        if self._contains_hangul(title):
            return f"{title} 관련 내용입니다."

        return f"{stock_name} 관련 최신 기사입니다."

    def get_news_for_front(self, stock_name: str, force_refresh: bool = False) -> dict[str, Any]:
        stock_name = stock_name.strip()
        if not stock_name:
            raise ValueError("stock must not be empty.")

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
        relevant_candidates = rank_relevant_candidates(stock_name=stock_name, candidates=candidates)
        result = self.analyze_news_with_llm(stock_name=stock_name, candidates=relevant_candidates)
        self.cache.save_cache(stock_name=stock_name, result=result)
        return result


@lru_cache(maxsize=1)
def get_news_service() -> NewsService:
    return NewsService()
