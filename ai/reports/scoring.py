from __future__ import annotations

from dataclasses import dataclass
from datetime import date, datetime
import re
from urllib.parse import urlparse


POSITIVE = "positive"
NEUTRAL = "neutral"
NEGATIVE = "negative"

_POSITIVE_MARKERS = ("positive", "bull", "긍정", "호재", "상승", "개선")
_NEGATIVE_MARKERS = ("negative", "bear", "부정", "악재", "하락", "우려")

_CATEGORY_RULES: tuple[tuple[str, tuple[str, ...]], ...] = (
    ("금리 이슈", ("금리", "연준", "cpi", "인플레", "환율")),
    ("실적 모멘텀", ("실적", "영업이익", "매출", "가이던스", "어닝")),
    ("수급 동향", ("외국인", "기관", "순매수", "수급")),
    ("경쟁 이슈", ("점유율", "경쟁", "파운드리", "tsmc")),
    ("규제 리스크", ("규제", "소송", "관세", "제재")),
    ("사업 모멘텀", ("hbm", "공급", "계약", "수주", "출시", "신제품", "ai")),
)

_HIGH_IMPACT_CATEGORIES = {"금리 이슈", "실적 모멘텀", "규제 리스크", "사업 모멘텀"}


@dataclass(frozen=True, slots=True)
class ProcessedNews:
    title: str
    summary: str
    sentiment: str
    tone_label: str
    url: str
    source: str
    date_text: str
    relative_time: str
    category: str
    impact_score: int


def clamp_int(value: float, low: int, high: int) -> int:
    return int(max(low, min(high, round(value))))


def clamp_float(value: float, low: float, high: float) -> float:
    return max(low, min(high, value))


def normalize_sentiment(value: str) -> str:
    lowered = (value or "").strip().lower()
    if any(marker in lowered for marker in _POSITIVE_MARKERS):
        return POSITIVE
    if any(marker in lowered for marker in _NEGATIVE_MARKERS):
        return NEGATIVE
    return NEUTRAL


def sentiment_label(value: str) -> str:
    normalized = normalize_sentiment(value)
    if normalized == POSITIVE:
        return "긍정"
    if normalized == NEGATIVE:
        return "부정"
    return "중립"


def sentiment_weight(value: str) -> int:
    normalized = normalize_sentiment(value)
    if normalized == POSITIVE:
        return 1
    if normalized == NEGATIVE:
        return -1
    return 0


def derive_news_category(title: str, summary: str) -> str:
    haystack = f"{title} {summary}".lower()
    for category, keywords in _CATEGORY_RULES:
        if any(keyword in haystack for keyword in keywords):
            return category
    return "시장 변동성"


def derive_news_impact(sentiment: str, category: str, date_text: str) -> int:
    score = 35
    normalized = normalize_sentiment(sentiment)
    if normalized != NEUTRAL:
        score += 18
    if category in _HIGH_IMPACT_CATEGORIES:
        score += 12

    days_ago = days_since(date_text)
    if days_ago == 0:
        score += 15
    elif days_ago == 1:
        score += 10
    elif 1 < days_ago <= 3:
        score += 6

    return clamp_int(score, 20, 95)


def source_label_from_url(url: str) -> str:
    parsed = urlparse(url or "")
    host = parsed.netloc.lower()
    if host.startswith("www."):
        host = host[4:]
    if not host:
        return "출처 미상"

    root = host.split(".")[0]
    if root.isascii():
        return root.upper() if len(root) <= 4 else root.capitalize()
    return root


def relative_time_label(date_text: str) -> str:
    days_ago = days_since(date_text)
    if days_ago <= 0:
        return "오늘"
    if days_ago == 1:
        return "어제"
    if days_ago < 7:
        return f"{days_ago}일 전"
    weeks = max(1, days_ago // 7)
    return f"{weeks}주 전"


def days_since(date_text: str) -> int:
    try:
        published_date = datetime.strptime(date_text, "%Y-%m-%d").date()
    except ValueError:
        return 7
    return max(0, (date.today() - published_date).days)


def split_summary_points(text: str, fallback: list[str] | None = None) -> list[str]:
    raw_text = (text or "").strip()
    if raw_text:
        normalized = raw_text.replace("\r", "\n")
        normalized = re.sub(r"[•\-]\s*", "\n", normalized)
        parts = re.split(r"\n+|(?<=[.!?。！？])\s+", normalized)
        items = [clean_sentence(part) for part in parts if clean_sentence(part)]
        if items:
            return items[:3]

    fallback = fallback or []
    return [clean_sentence(item) for item in fallback if clean_sentence(item)][:3]


def clean_sentence(text: str) -> str:
    collapsed = re.sub(r"\s+", " ", (text or "").strip())
    return collapsed.strip(" -•")


def band_position_percent(current_price: int | None, low_price: int | None, high_price: int | None) -> int:
    if not current_price or not low_price or not high_price or high_price <= low_price:
        return 50
    return clamp_int((current_price - low_price) * 100.0 / (high_price - low_price), 0, 100)


def risk_level_label(score: int) -> str:
    if score >= 75:
        return "매우 높음"
    if score >= 60:
        return "높음"
    if score >= 40:
        return "보통"
    return "낮음"


def descriptive_risk_level(score: int) -> str:
    if score >= 75:
        return "높음 (High)"
    if score >= 45:
        return "보통 (Medium)"
    return "낮음 (Low)"
