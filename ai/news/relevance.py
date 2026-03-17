from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from .entity import normalize_entity_name

_HIGH_SIGNAL_KEYWORDS = {
    "실적": 3.0,
    "영업이익": 3.0,
    "매출": 2.5,
    "수주": 3.0,
    "공급": 2.5,
    "공급계약": 3.0,
    "계약": 2.5,
    "투자": 2.5,
    "증설": 2.5,
    "생산": 2.0,
    "증산": 2.0,
    "가동": 1.5,
    "신제품": 2.0,
    "출시": 2.0,
    "양산": 2.0,
    "인수합병": 3.0,
    "m&a": 3.0,
    "합병": 2.5,
    "지분": 2.0,
    "자사주": 2.5,
    "배당": 2.5,
    "가이던스": 2.5,
    "목표주가": 1.5,
    "인허가": 2.5,
    "승인": 2.0,
    "규제": 2.5,
    "행정처분": 3.0,
    "소송": 2.5,
    "리콜": 3.0,
    "타격": 2.0,
    "우려": 1.5,
    "회복": 1.5,
    "흑자": 2.5,
    "적자": 2.5,
    "호재": 1.5,
    "악재": 1.5,
    "파운드리": 1.5,
    "hbm": 1.5,
    "ai": 1.5,
    "gpu": 1.0,
    "반도체": 1.5,
}

_LOW_SIGNAL_KEYWORDS = {
    "채용": 4.0,
    "입사": 4.0,
    "사내": 2.5,
    "행사": 2.5,
    "전시": 3.0,
    "전시회": 3.0,
    "캠페인": 4.0,
    "브랜드": 2.5,
    "아트": 3.0,
    "미술관": 4.0,
    "공헌": 3.0,
    "csr": 3.0,
    "봉사": 3.0,
    "장학": 3.0,
    "성금": 3.0,
    "후원": 3.0,
    "홍보": 3.0,
    "구독": 1.5,
    "콜렉션": 3.0,
    "파트너십": 1.0,
    "현대미술관": 4.0,
    "콘텐츠": 1.5,
    "연예": 4.0,
    "방송": 2.5,
    "인터뷰": 2.0,
    "기부": 3.0,
}


@dataclass(frozen=True, slots=True)
class RelevanceScore:
    score: float
    keep: bool
    reasons: tuple[str, ...]


def score_candidate_relevance(stock_name: str, candidate: dict[str, Any]) -> RelevanceScore:
    title = str(candidate.get("title", "")).strip()
    description = str(candidate.get("description", "")).strip()
    stock = normalize_entity_name(stock_name)
    text = f"{title} {description}".lower()
    reasons: list[str] = []
    score = 0.0

    stock_mentions = _count_mentions(stock.lower(), text)
    if stock_mentions:
        score += min(stock_mentions, 3) * 1.2
        reasons.append("mentions_target")

    entity_count = len(candidate.get("entities", []))
    if entity_count > 1:
        score += 0.4
        reasons.append("has_peer_entities")

    for keyword, weight in _HIGH_SIGNAL_KEYWORDS.items():
        if keyword.lower() in text:
            score += weight
            reasons.append(f"high:{keyword}")

    for keyword, weight in _LOW_SIGNAL_KEYWORDS.items():
        if keyword.lower() in text:
            score -= weight
            reasons.append(f"low:{keyword}")

    if title.endswith("...") or title.endswith("…"):
        score -= 0.4
        reasons.append("truncated_title")

    keep = score >= 1.5
    return RelevanceScore(score=score, keep=keep, reasons=tuple(reasons))


def rank_relevant_candidates(stock_name: str, candidates: list[dict[str, Any]]) -> list[dict[str, Any]]:
    scored: list[dict[str, Any]] = []

    for candidate in candidates:
        relevance = score_candidate_relevance(stock_name, candidate)
        enriched = dict(candidate)
        enriched["relevance_score"] = relevance.score
        enriched["relevance_reasons"] = list(relevance.reasons)
        enriched["relevance_keep"] = relevance.keep
        scored.append(enriched)

    kept = [candidate for candidate in scored if candidate["relevance_keep"]]
    kept.sort(key=lambda item: (item["relevance_score"], item.get("pub_date_ymd", "")), reverse=True)

    if kept:
        return kept

    scored.sort(key=lambda item: (item["relevance_score"], item.get("pub_date_ymd", "")), reverse=True)
    return scored[: min(len(scored), 6)]


def _count_mentions(needle: str, haystack: str) -> int:
    if not needle:
        return 0
    return haystack.count(needle)
