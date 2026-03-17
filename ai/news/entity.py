from __future__ import annotations

import html
import re
from collections.abc import Iterable

_KOREAN_RANGE = "가-힣"

_LEGAL_SUFFIX_PATTERNS = (
    r"^주식회사\s*",
    r"^\(주\)\s*",
    r"^㈜\s*",
    r"\s+inc\.?$",
    r"\s+corp\.?$",
    r"\s+corporation$",
    r"\s+co\.,?\s*ltd\.?$",
    r"\s+ltd\.?$",
    r"\s+plc$",
)

_STOPWORDS = {
    "증시",
    "코스피",
    "코스닥",
    "외국인",
    "기관",
    "개인",
    "투자자",
    "시장",
    "업종",
    "실적",
    "주가",
    "매수",
    "매도",
    "상승",
    "하락",
    "급등",
    "급락",
    "강세",
    "약세",
    "흑자",
    "적자",
    "호재",
    "악재",
    "전망",
    "우려",
    "기대",
    "협력",
    "확대",
    "강화",
    "축소",
    "감소",
    "증가",
    "회복",
    "부진",
    "뉴스",
    "기사",
    "오늘",
    "내일",
    "오전",
    "오후",
}

_ENTITY_TOKEN_PATTERN = re.compile(
    rf"[A-Za-z0-9{_KOREAN_RANGE}][A-Za-z0-9{_KOREAN_RANGE}&.\-]{{1,29}}"
)

_PARTICLE_SUFFIXES = (
    "에서",
    "에게",
    "으로",
    "와",
    "과",
    "은",
    "는",
    "이",
    "가",
    "을",
    "를",
    "도",
    "만",
    "에",
    "의",
)


def clean_html_text(text: str) -> str:
    value = html.unescape(text or "")
    value = re.sub(r"<[^>]+>", " ", value)
    value = re.sub(r"\s+", " ", value).strip()
    return value


def normalize_entity_name(name: str) -> str:
    value = clean_html_text(name)
    value = re.sub(r"\s+", " ", value).strip()
    value = value.strip(".,:;|/\\[]{}<>\"'")

    for pattern in _LEGAL_SUFFIX_PATTERNS:
        value = re.sub(pattern, "", value, flags=re.IGNORECASE)

    value = re.sub(r"\s+", " ", value).strip()
    return value


def build_entity_aliases(name: str) -> set[str]:
    normalized = normalize_entity_name(name)
    if not normalized:
        return set()

    aliases = {normalized}
    aliases.add(normalized.replace(" ", ""))

    compact = re.sub(rf"[^A-Za-z0-9{_KOREAN_RANGE}]", "", normalized)
    if compact:
        aliases.add(compact)

    return {alias for alias in aliases if len(alias) >= 2}


def _normalize_candidate_token(token: str) -> str:
    token = normalize_entity_name(token)
    token = token.strip(".,:;|/\\[]{}<>\"'")
    token = re.sub(r"\s+", " ", token).strip()
    token = _strip_korean_particles(token)
    return token


def _strip_korean_particles(token: str) -> str:
    for suffix in _PARTICLE_SUFFIXES:
        if token.endswith(suffix) and len(token) - len(suffix) >= 2:
            return token[: -len(suffix)]

    return token


def _looks_like_entity(token: str) -> bool:
    if len(token) < 2:
        return False

    compact = token.replace(" ", "")
    if compact.lower() in _STOPWORDS:
        return False

    if re.fullmatch(r"\d+", compact):
        return False

    has_korean = bool(re.search(rf"[{_KOREAN_RANGE}]", token))
    has_alpha = bool(re.search(r"[A-Za-z]", token))
    has_digit = bool(re.search(r"\d", token))
    return has_korean or has_alpha or has_digit


def extract_entity_candidates(*texts: str) -> list[str]:
    candidates: dict[str, str] = {}

    for text in texts:
        cleaned = clean_html_text(text)
        for raw in _ENTITY_TOKEN_PATTERN.findall(cleaned):
            token = _normalize_candidate_token(raw)
            if not _looks_like_entity(token):
                continue

            key = token.casefold().replace(" ", "")
            candidates.setdefault(key, token)

    return sorted(candidates.values(), key=lambda value: (-len(value), value))


def collect_news_entities(stock_name: str, title: str, description: str) -> dict[str, object]:
    stock = normalize_entity_name(stock_name)
    stock_aliases = build_entity_aliases(stock)

    extracted = extract_entity_candidates(title, description)
    ordered_entities: list[str] = []

    if stock:
        ordered_entities.append(stock)

    for entity in extracted:
        normalized = normalize_entity_name(entity)
        if not normalized:
            continue

        aliases = build_entity_aliases(normalized)
        if aliases & stock_aliases:
            continue

        if normalized not in ordered_entities:
            ordered_entities.append(normalized)

    return {
        "stock": stock,
        "stock_aliases": sorted(stock_aliases),
        "entities": ordered_entities,
    }


def entity_in_text(entity: str, text: str) -> bool:
    aliases = build_entity_aliases(entity)
    haystack = clean_html_text(text)

    for alias in aliases:
        if alias and alias in haystack:
            return True

    return False


def filter_relevant_entities(entities: Iterable[str], text: str) -> list[str]:
    matched: list[str] = []

    for entity in entities:
        normalized = normalize_entity_name(entity)
        if normalized and entity_in_text(normalized, text):
            matched.append(normalized)

    return matched
