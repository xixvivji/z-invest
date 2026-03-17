from __future__ import annotations

from dataclasses import dataclass
from functools import lru_cache
from typing import Any

from .entity import filter_relevant_entities, normalize_entity_name

_CLAUSE_SEPARATORS = (
    "반면",
    "반면에",
    "한편",
    "반대로",
    "대신",
    "그러나",
    "지만",
    ",",
    ";",
)

_COMPARATIVE_NEGATIVE_PATTERNS = (
    "부진",
    "뒤처진",
    "밀렸",
    "낮",
    "약했",
)

_COMPARATIVE_POSITIVE_PATTERNS = (
    "나아",
    "앞섰",
    "우위",
    "강했",
    "높",
)

_DIRECT_POLARITY_HINTS = {
    "positive": (
        "강세",
        "상승",
        "급등",
        "호재",
        "개선",
        "흑자",
        "수혜",
        "확대",
        "성장",
        "회복",
    ),
    "negative": (
        "약세",
        "하락",
        "급락",
        "악재",
        "축소",
        "적자",
        "타격",
        "부진",
        "둔화",
        "위축",
    ),
}

_SENTIMENT_MAP = {
    "positive": "긍정",
    "neutral": "중립",
    "negative": "부정",
}


@dataclass(frozen=True, slots=True)
class ClauseSentiment:
    entity: str
    clause: str
    label: str
    score: float


class FinBertUnavailableError(RuntimeError):
    """Raised when KR-FinBert dependencies are unavailable."""


class TargetSentimentAnalyzer:
    def __init__(self, model_name: str = "snunlp/KR-FinBert-SC") -> None:
        try:
            import torch
            from transformers import AutoModelForSequenceClassification, AutoTokenizer
        except ImportError as exc:
            raise FinBertUnavailableError(
                "KR-FinBert-SC requires 'transformers' and 'torch'. "
                "Install them in ai/requirements.txt before enabling stock sentiment scoring."
            ) from exc

        self._torch = torch
        self._tokenizer = AutoTokenizer.from_pretrained(model_name)
        self._model = AutoModelForSequenceClassification.from_pretrained(model_name)
        self._model.eval()

        config = getattr(self._model, "config", None)
        id2label = getattr(config, "id2label", None) or {0: "negative", 1: "neutral", 2: "positive"}
        self._id2label = {int(key): str(value).lower() for key, value in id2label.items()}

    def score_text(self, text: str) -> tuple[str, float, dict[str, float]]:
        inputs = self._tokenizer(text, return_tensors="pt", truncation=True, max_length=256)
        with self._torch.no_grad():
            logits = self._model(**inputs).logits
            probs = self._torch.softmax(logits, dim=-1)[0]

        scored = {self._id2label[index]: float(probs[index]) for index in range(len(probs))}
        label = max(scored, key=scored.get)
        return label, scored[label], scored

    def analyze_candidate(self, candidate: dict[str, Any]) -> str:
        title = str(candidate.get("title", "")).strip()
        description = str(candidate.get("description", "")).strip()
        text = " ".join(part for part in (title, description) if part).strip()
        entities = [normalize_entity_name(value) for value in candidate.get("entities", [])]
        target_stock = normalize_entity_name(str(candidate.get("stock", "")))

        if not text or not target_stock:
            return _SENTIMENT_MAP["neutral"]

        clauses = split_into_clauses(text)
        clause_scores = [
            self._analyze_clause(target_stock=target_stock, clause=clause, entities=entities)
            for clause in clauses
        ]
        relevant = [item for item in clause_scores if item is not None]

        if not relevant:
            label, _, _ = self.score_text(text)
            return _SENTIMENT_MAP.get(label, _SENTIMENT_MAP["neutral"])

        totals = {"positive": 0.0, "neutral": 0.0, "negative": 0.0}
        for item in relevant:
            totals[item.label] += item.score

        if totals["positive"] - totals["negative"] >= 0.25:
            return _SENTIMENT_MAP["positive"]
        if totals["negative"] - totals["positive"] >= 0.25:
            return _SENTIMENT_MAP["negative"]
        return _SENTIMENT_MAP["neutral"]

    def _analyze_clause(
        self,
        target_stock: str,
        clause: str,
        entities: list[str],
    ) -> ClauseSentiment | None:
        matched_entities = filter_relevant_entities(entities, clause)
        if matched_entities and target_stock not in matched_entities:
            return None

        label, score, probs = self.score_text(clause)
        adjusted_label, adjusted_score = _apply_comparison_rules(
            clause=clause,
            target_stock=target_stock,
            matched_entities=matched_entities or [target_stock],
            base_label=label,
            base_score=score,
            probs=probs,
        )
        return ClauseSentiment(entity=target_stock, clause=clause, label=adjusted_label, score=adjusted_score)


def split_into_clauses(text: str) -> list[str]:
    clauses = [text.strip()]
    for separator in _CLAUSE_SEPARATORS:
        next_clauses: list[str] = []
        for clause in clauses:
            next_clauses.extend(part.strip() for part in clause.split(separator))
        clauses = [clause for clause in next_clauses if clause]
    return clauses or [text.strip()]


def _apply_comparison_rules(
    clause: str,
    target_stock: str,
    matched_entities: list[str],
    base_label: str,
    base_score: float,
    probs: dict[str, float],
) -> tuple[str, float]:
    text = clause.strip()
    hinted = _match_direct_hint(text)
    if hinted is not None:
        return hinted, max(base_score, 0.9)

    for other in matched_entities:
        if other == target_stock:
            continue

        lower_text = text.lower()
        target_before_other = lower_text.find(target_stock.lower()) < lower_text.find(other.lower())

        if "보다" in text:
            if any(pattern in text for pattern in _COMPARATIVE_POSITIVE_PATTERNS):
                if target_before_other:
                    return "negative", max(base_score, probs.get("negative", base_score))
                return "positive", max(base_score, probs.get("positive", base_score))

            if any(pattern in text for pattern in _COMPARATIVE_NEGATIVE_PATTERNS):
                if target_before_other:
                    return "positive", max(base_score, probs.get("positive", base_score))
                return "negative", max(base_score, probs.get("negative", base_score))

    return base_label, base_score


def _match_direct_hint(text: str) -> str | None:
    for label, keywords in _DIRECT_POLARITY_HINTS.items():
        if any(keyword in text for keyword in keywords):
            return label
    return None


@lru_cache(maxsize=1)
def get_target_sentiment_analyzer(model_name: str = "snunlp/KR-FinBert-SC") -> TargetSentimentAnalyzer:
    return TargetSentimentAnalyzer(model_name=model_name)
