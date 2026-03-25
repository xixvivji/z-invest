from __future__ import annotations

from dataclasses import dataclass
from datetime import date, datetime
import re
from urllib.parse import urlparse

from ai.news.entity import build_entity_aliases


POSITIVE = "positive"
NEUTRAL = "neutral"
NEGATIVE = "negative"

_POSITIVE_MARKERS = ("positive", "bull", "긍정", "호재", "상승", "개선")
_NEGATIVE_MARKERS = ("negative", "bear", "부정", "악재", "하락", "우려")

_CATEGORY_RULES: tuple[tuple[str, tuple[str, ...]], ...] = (
    ("금리 이슈", ("금리", "연준", "cpi", "인플레", "환율")),
    ("실적 모멘텀", ("실적", "영업이익", "매출", "가이던스", "순이익")),
    ("수급 동향", ("외국인", "기관", "순매수", "수급")),
    ("경쟁 이슈", ("점유율", "경쟁", "파운드리", "tsmc")),
    ("규제 리스크", ("규제", "소송", "관세", "제재")),
    ("사업 모멘텀", ("hbm", "공급", "계약", "수주", "출시", "신제품", "ai")),
)

_CATEGORY_IMPACT_WEIGHTS = {
    "금리 이슈": 18,
    "실적 모멘텀": 18,
    "사업 모멘텀": 16,
    "규제 리스크": 17,
    "경쟁 이슈": 14,
    "수급 동향": 12,
    "시장 변동성": 10,
}

_HIGH_CREDIBILITY_SOURCES = {
    "dart",
    "kind",
    "yonhap",
    "yna",
    "reuters",
    "bloomberg",
    "wsj",
}

_MEDIUM_CREDIBILITY_SOURCES = {
    "newsis",
    "edaily",
    "hankyung",
    "mk",
    "sedaily",
    "mt",
    "fnnews",
    "chosunbiz",
    "nocutnews",
    "bizwatch",
    "zdnet",
}

_NUMERIC_SIGNAL_PATTERN = re.compile(r"\d+(?:[.,]\d+)?[%억만조원주배]?")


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
    display_score: int
    display_label: str
    display_tone: str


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


def derive_news_impact(
    stock_name: str,
    title: str,
    summary: str,
    category: str,
    date_text: str,
    url: str,
) -> int:
    score = 18
    score += _CATEGORY_IMPACT_WEIGHTS.get(category, 10)
    score += _source_impact_weight(url)
    score += _direct_relevance_weight(stock_name=stock_name, title=title, summary=summary)
    score += _numeric_signal_weight(title=title, summary=summary)

    days_ago = days_since(date_text)
    if days_ago == 0:
        score += 18
    elif days_ago == 1:
        score += 12
    elif 1 < days_ago <= 3:
        score += 7
    elif 3 < days_ago <= 7:
        score += 3

    return clamp_int(score, 20, 95)


def derive_news_display(sentiment: str, impact_score: int) -> tuple[int, str, str]:
    normalized = normalize_sentiment(sentiment)
    if normalized == POSITIVE:
        return impact_score, "영향력", POSITIVE
    if normalized == NEGATIVE:
        return -impact_score, "리스크", NEGATIVE
    return 0, "중립", NEUTRAL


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
        normalized = re.sub(r"[•·-]\s*", "\n", normalized)
        parts = re.split(r"\n+|(?<=[.!?])\s+", normalized)
        items = [clean_sentence(part) for part in parts if clean_sentence(part)]
        if items:
            return items[:3]

    fallback = fallback or []
    return [clean_sentence(item) for item in fallback if clean_sentence(item)][:3]


def clean_sentence(text: str) -> str:
    collapsed = re.sub(r"\s+", " ", (text or "").strip())
    return collapsed.strip(" -•·")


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


def _source_impact_weight(url: str) -> int:
    host = urlparse(url or "").netloc.lower()
    if host.startswith("www."):
        host = host[4:]

    root = host.split(".")[0]
    if root in _HIGH_CREDIBILITY_SOURCES:
        return 10
    if root in _MEDIUM_CREDIBILITY_SOURCES:
        return 6
    if root:
        return 4
    return 2


def _direct_relevance_weight(stock_name: str, title: str, summary: str) -> int:
    aliases = build_entity_aliases(stock_name)
    if not aliases:
        return 0

    title_text = (title or "").lower()
    summary_text = (summary or "").lower()

    for alias in aliases:
        lowered_alias = alias.lower()
        if lowered_alias and lowered_alias in title_text:
            return 12
    for alias in aliases:
        lowered_alias = alias.lower()
        if lowered_alias and lowered_alias in summary_text:
            return 8
    return 0


def _numeric_signal_weight(title: str, summary: str) -> int:
    title_hits = len(_NUMERIC_SIGNAL_PATTERN.findall(title or ""))
    summary_hits = len(_NUMERIC_SIGNAL_PATTERN.findall(summary or ""))
    if title_hits:
        return 6
    if summary_hits:
        return 3
    return 0
