from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime
from functools import lru_cache
import hashlib
import json
import logging
import os
from pathlib import Path

from ai.env import load_ai_env, resolve_ai_path
from ai.news.service import NewsService, get_news_service

from .cache import ReportCache
from .schemas import (
    AnnualRevenueInput,
    AnnualRevenuePoint,
    CandleMetricsInput,
    GrowthAnalysisSection,
    HeaderSection,
    IndicatorCard,
    InvestmentSummarySection,
    LatestNewsItem,
    PeerComparisonItem,
    PositionContextInput,
    RiskCheckItem,
    RiskNewsItem,
    ShortformGenerateRequest,
    ShortformReportResponse,
    StockDetailGenerateRequest,
    StockDetailReportResponse,
    TradeDecisionSection,
    TradeGenerateRequest,
    TradeInsightSection,
    TradeReportResponse,
    ValuationSection,
    VideoSummaryPoint,
)
from .scoring import (
    NEGATIVE,
    POSITIVE,
    ProcessedNews,
    band_position_percent,
    clamp_float,
    clamp_int,
    derive_news_category,
    derive_news_display,
    derive_news_impact,
    descriptive_risk_level,
    normalize_sentiment,
    relative_time_label,
    sentiment_label,
    sentiment_weight,
    source_label_from_url,
    split_summary_points,
)

logger = logging.getLogger(__name__)


def _read_int_env(name: str, default: int) -> int:
    raw = os.getenv(name, "").strip()
    if not raw:
        return default
    try:
        return int(raw)
    except ValueError:
        return default


def _text(value: str | None, fallback: str = "") -> str:
    if value is None:
        return fallback
    stripped = value.strip()
    return stripped or fallback


def _stock_name(stock_code: str | None, stock_name: str | None) -> str:
    return _text(stock_name, _text(stock_code, "해당 종목"))


def _round_one(value: float | None) -> float | None:
    if value is None:
        return None
    return round(value, 1)


@dataclass(frozen=True, slots=True)
class ReportSettings:
    cache_db_path: Path
    trade_ttl_minutes: int
    shortform_ttl_minutes: int
    stock_detail_ttl_minutes: int

    @classmethod
    def from_env(cls) -> "ReportSettings":
        load_ai_env()
        return cls(
            cache_db_path=resolve_ai_path(
                os.getenv("AI_REPORT_CACHE_DB_PATH"),
                Path("reports") / "ai_report_cache.db",
            ),
            trade_ttl_minutes=_read_int_env("AI_REPORT_TRADE_TTL_MINUTES", 3),
            shortform_ttl_minutes=_read_int_env("AI_REPORT_SHORTFORM_TTL_MINUTES", 5),
            stock_detail_ttl_minutes=_read_int_env("AI_REPORT_STOCK_DETAIL_TTL_MINUTES", 10),
        )


class ReportService:
    def __init__(
        self,
        settings: ReportSettings | None = None,
        news_service: NewsService | None = None,
    ) -> None:
        self.settings = settings or ReportSettings.from_env()
        self.cache = ReportCache(self.settings.cache_db_path)
        self.news_service = news_service or get_news_service()

    def _legacy_generate_trade_report(self, request: TradeGenerateRequest) -> TradeReportResponse:
        stock_code = _text(request.stockCode)
        stock_name = _stock_name(request.stockCode, request.stockName)
        trade_mode = _text(request.tradeMode, "buy").lower()
        cache_key = self._cache_key("trade", request.model_dump(exclude={"forceRefresh"}))
        if not request.forceRefresh:
            try:
                cached = self.cache.load_cache("trade", cache_key, self.settings.trade_ttl_minutes)
                if cached is not None:
                    return TradeReportResponse.model_validate(cached)
            except Exception as exc:
                logger.warning("Ignoring invalid trade cache for key=%s: %s", cache_key, exc)

        news_items = self._load_news(stock_name, request.forceRefresh)
        risk_score = self._trade_risk_score(request=request, news_items=news_items)
        response = TradeReportResponse(
            stockCode=stock_code,
            stockName=stock_name,
            reportTitle="AI 투자 도우미",
            headline=self._trade_headline(trade_mode, risk_score),
            riskLabel=risk_level_label(risk_score),
            riskScore=risk_score,
            latestNewsTitle="최신 뉴스 요약",
            latestNews=[
                TradeNewsItem(
                    category=item.category,
                    title=item.title,
                    description=item.summary,
                    publishedAt=item.relative_time,
                    sentiment=item.tone_label,
                    url=item.url,
                )
                for item in news_items[:3]
            ],
            advisorTitle="AI 어드바이저 조언",
            advisorAdvice=self._trade_advice(request=request, risk_score=risk_score, news_items=news_items),
            recommendedAction=self._trade_action(trade_mode, risk_score),
            generatedAt=self._generated_at_iso(),
        )
        self.cache.save_cache("trade", cache_key, response.model_dump())
        return response

    def generate_trade_report(self, request: TradeGenerateRequest) -> TradeReportResponse:
        stock_code = _text(request.stockCode)
        stock_name = _stock_name(request.stockCode, request.stockName)
        trade_mode = _text(request.tradeMode, "buy").lower()
        cache_key = self._cache_key("trade", request.model_dump(exclude={"forceRefresh"}))
        if not request.forceRefresh:
            try:
                cached = self.cache.load_cache("trade", cache_key, self.settings.trade_ttl_minutes)
                if cached is not None:
                    return TradeReportResponse.model_validate(cached)
            except Exception as exc:
                logger.warning("Ignoring invalid trade cache for key=%s: %s", cache_key, exc)

        news_items = self._load_news(stock_name, request.forceRefresh)
        risk_score = self._trade_risk_score(request=request, news_items=news_items)
        response = TradeReportResponse(
            stockCode=stock_code,
            stockName=stock_name,
            reportTitle="AI 투자 도우미",
            reportSubtitle="주문 전 핵심 포인트를 한 번 더 확인해보세요.",
            orderDecision=TradeDecisionSection(
                title="현재 주문 판단",
                badgeLabel=self._trade_badge_label(trade_mode),
                description=self._trade_order_decision(
                    request=request,
                    trade_mode=trade_mode,
                    risk_score=risk_score,
                ),
            ),
            flowCheck=TradeInsightSection(
                title="최근 수급 흐름",
                description=self._trade_flow_summary(request=request, news_items=news_items),
            ),
            riskCheck=TradeInsightSection(
                title="리스크 점검",
                description=self._trade_risk_summary(
                    request=request,
                    risk_score=risk_score,
                    news_items=news_items,
                ),
            ),
            aiOpinion=TradeInsightSection(
                title="AI 한줄 의견",
                description=self._trade_ai_opinion(
                    request=request,
                    risk_score=risk_score,
                    news_items=news_items,
                ),
            ),
            recommendedAction=self._trade_action(trade_mode, risk_score),
            generatedAt=self._generated_at_iso(),
        )
        self.cache.save_cache("trade", cache_key, response.model_dump())
        return response

    def generate_shortform_report(self, request: ShortformGenerateRequest) -> ShortformReportResponse:
        stock_code = _text(request.stockCode)
        stock_name = _stock_name(request.stockCode, request.stockName)
        cache_key = self._cache_key("shortform", request.model_dump(exclude={"forceRefresh"}))
        if not request.forceRefresh:
            try:
                cached = self.cache.load_cache("shortform", cache_key, self.settings.shortform_ttl_minutes)
                if cached is not None:
                    response = ShortformReportResponse.model_validate(cached)
                    stt_video_points = [
                        _text(request.sttSummary1),
                        _text(request.sttSummary2),
                        _text(request.sttSummary3),
                    ]
                    video_points = [VideoSummaryPoint(text=text) for text in stt_video_points if text]
                    if not video_points:
                        video_points = [VideoSummaryPoint(text=f"{stock_name} 관련 영상 요약이 아직 없습니다.")]
                    indicator_cards = [
                        card for card in response.indicatorCards if "숏폼 반응" not in card.title
                    ]
                    return response.model_copy(
                        update={
                            "reportTitle": "AI 심층 분석 리포트",
                            "beginnerAnalysisTitle": "종목 심층 분석",
                            "riskNewsTitle": "최신 뉴스 & 리스크",
                            "ctaText": f"{stock_name} 소액 투자하기",
                            "videoSummary": video_points,
                            "indicatorCards": indicator_cards,
                        }
                    )
            except Exception as exc:
                logger.warning("Ignoring invalid shortform cache for key=%s: %s", cache_key, exc)

        news_items = self._load_news(stock_name, request.forceRefresh)
        flow_total = (request.foreignNetBuyQuantity or 0) + (request.institutionNetBuyQuantity or 0)
        stt_video_points = [
            _text(request.sttSummary1),
            _text(request.sttSummary2),
            _text(request.sttSummary3),
        ]
        video_points = [text for text in stt_video_points if text]
        if not video_points:
            video_points = [f"{stock_name} 관련 영상 요약이 아직 없습니다."]

        indicator_cards = [
            IndicatorCard(
                title="수급 흐름",
                subtitle="외국인·기관 수급 합산",
                valueText="긍정" if flow_total >= 0 else "주의",
                valueTone="positive" if flow_total >= 0 else "warning",
                description=(
                    f"외국인·기관 순매수 합계가 {flow_total:+,}주입니다. "
                    + ("수급이 버텨주는 편입니다." if flow_total >= 0 else "차익 실현 압력이 남아 있습니다.")
                ),
            ),
            IndicatorCard(
                title="가격/변동성",
                subtitle="분봉·일봉 기반 단기 흐름",
                valueText=self._shortform_price_badge(request),
                valueTone="positive" if (request.changeRate or 0.0) >= 0 else "warning",
                description=self._shortform_price_description(request),
            ),
        ]

        risk_news = self._build_risk_news_items(news_items)

        response = ShortformReportResponse(
            reportTitle="AI 심층 분석 리포트",
            stockLabel=f"{stock_name} ({stock_code})".strip(),
            videoSummary=[VideoSummaryPoint(text=text) for text in video_points[:3]],
            beginnerAnalysisTitle="관련 뉴스 분석",
            indicatorCards=indicator_cards,
            riskNewsTitle="관련 뉴스 분석",
            riskNews=risk_news,
            ctaText=f"{stock_name} 소액 투자하기",
            generatedAt=self._generated_at_iso(),
        )
        response = response.model_copy(
            update={
                "reportTitle": "AI 심층 분석 리포트",
                "beginnerAnalysisTitle": "종목 심층 분석",
                "riskNewsTitle": "최신 뉴스 & 리스크",
                "ctaText": f"{stock_name} 소액 투자하기",
                "indicatorCards": [card for card in response.indicatorCards if "숏폼 반응" not in card.title],
            }
        )
        self.cache.save_cache("shortform", cache_key, response.model_dump())
        return response

    def generate_stock_detail_report(self, request: StockDetailGenerateRequest) -> StockDetailReportResponse:
        stock_code = _text(request.stockCode)
        stock_name = _stock_name(request.stockCode, request.stockName)
        cache_key = self._cache_key("stock-detail", request.model_dump(exclude={"forceRefresh"}))
        if not request.forceRefresh:
            try:
                cached = self.cache.load_cache("stock-detail", cache_key, self.settings.stock_detail_ttl_minutes)
                if cached is not None:
                    return StockDetailReportResponse.model_validate(cached)
            except Exception as exc:
                logger.warning("Ignoring invalid stock-detail cache for key=%s: %s", cache_key, exc)

        news_items = self._load_news(stock_name, request.forceRefresh)
        position_percent = band_position_percent(
            request.currentPrice or 0,
            request.fiftyTwoWeekLowPrice,
            request.fiftyTwoWeekHighPrice,
        )
        opinion, upside_rate = self._stock_opinion(request=request, news_items=news_items, position_percent=position_percent)
        target_price = int(round((request.currentPrice or 0) * (1 + upside_rate / 100.0), -2))
        growth_drivers = self._growth_drivers(request=request, news_items=news_items)
        annual_revenue_points = self._build_annual_revenue_points(
            request=request,
            news_items=news_items,
        )
        risk_checks = self._risk_checks(request=request, news_items=news_items)

        response = StockDetailReportResponse(
            reportTitle="AI 리포트 상세",
            header=HeaderSection(
                stockLabel=f"{stock_name} ({stock_code})".strip(),
                title=self._stock_header_title(request=request, opinion=opinion, news_items=news_items),
                updatedAt=self._generated_at_label(),
            ),
            investmentSummary=InvestmentSummarySection(
                opinion=opinion,
                targetPrice=target_price,
                upsideRate=round(upside_rate, 1),
                summary=self._investment_summary(request=request, opinion=opinion, upside_rate=upside_rate, news_items=news_items),
            ),
            growthAnalysis=GrowthAnalysisSection(
                title="성장성 분석",
                drivers=growth_drivers,
                annualRevenueTitle="예상 매출 추이",
                annualRevenueUnit="단위: 조원",
                annualRevenues=annual_revenue_points,
                aiView=self._growth_view(
                    request=request,
                    opinion=opinion,
                    growth_drivers=growth_drivers,
                    annual_revenue_points=annual_revenue_points,
                ),
            ),
            riskChecks=risk_checks,
            latestNews=[
                LatestNewsItem(
                    toneLabel=item.tone_label,
                    title=item.title,
                    source=item.source,
                    publishedAt=item.relative_time,
                    sentiment=item.tone_label,
                    url=item.url,
                )
                for item in news_items[:3]
            ],
            peerComparisons=[
                PeerComparisonItem(
                    name=peer.name,
                    metric=peer.metric,
                    value=peer.value,
                    highlighted=peer.highlighted,
                )
                for peer in (request.peerComparisons or [])
            ],
            valuation=ValuationSection(
                currentPositionPercent=position_percent,
                currentPrice=request.currentPrice or 0,
                lowPrice=request.fiftyTwoWeekLowPrice or request.currentPrice or 0,
                highPrice=request.fiftyTwoWeekHighPrice or request.currentPrice or 0,
                insight=self._valuation_insight(position_percent=position_percent, opinion=opinion),
            ),
            generatedAt=self._generated_at_iso(),
        )
        self.cache.save_cache("stock-detail", cache_key, response.model_dump())
        return response

    def _load_news(self, stock_name: str, force_refresh: bool) -> list[ProcessedNews]:
        stock_name = _text(stock_name, "해당 종목")
        payload = self.news_service.get_news_for_front(stock_name=stock_name, force_refresh=force_refresh)
        processed: list[ProcessedNews] = []
        for item in payload.get("news", [])[:3]:
            title = str(item.get("title", "")).strip()
            summary = str(item.get("summary", "")).strip()
            url = str(item.get("url", "")).strip()
            sentiment = str(item.get("sentiment", "")).strip()
            date_text = str(item.get("time", "")).strip()
            category = derive_news_category(title, summary)
            impact_score = derive_news_impact(
                stock_name=stock_name,
                title=title,
                summary=summary,
                category=category,
                date_text=date_text,
                url=url,
            )
            display_score, display_label, display_tone = derive_news_display(sentiment, impact_score)
            processed.append(
                ProcessedNews(
                    title=title or f"{stock_name} 관련 뉴스",
                    summary=summary or f"{stock_name} 관련 주요 뉴스입니다.",
                    sentiment=normalize_sentiment(sentiment),
                    tone_label=sentiment_label(sentiment),
                    url=url,
                    source=source_label_from_url(url),
                    date_text=date_text,
                    relative_time=relative_time_label(date_text),
                    category=category,
                    impact_score=impact_score,
                    display_score=display_score,
                    display_label=display_label,
                    display_tone=display_tone,
                )
            )
        return processed

    def _build_risk_news_items(self, news_items: list[ProcessedNews]) -> list[RiskNewsItem]:
        ranked_items = sorted(news_items, key=lambda item: (abs(item.display_score), item.impact_score), reverse=True)
        return [
            RiskNewsItem(
                score=item.display_score,
                label=item.display_label,
                title=item.title,
                source=item.source,
                publishedAt=item.relative_time,
                tone=item.display_tone,
                url=item.url,
            )
            for item in ranked_items[:3]
        ]

    def _trade_risk_score(self, request: TradeGenerateRequest, news_items: list[ProcessedNews]) -> int:
        risk = 42.0
        change_rate = request.changeRate or 0.0
        risk += min(abs(change_rate) * 5.5, 18.0)

        holding_ratio = request.holdingRatio or 0.0
        risk += min(holding_ratio * 30.0, 18.0)

        news_bias = sum(sentiment_weight(item.sentiment) * item.impact_score for item in news_items) / 18.0
        risk -= news_bias

        candle = request.candleMetrics
        if candle is not None:
            risk += min(abs(candle.averageDailyRangeRate or 0.0) * 1.8, 12.0)
            risk += min(abs(candle.intradayRangeRate or 0.0) * 1.2, 10.0)
            if (candle.minuteTrendRate30 or 0.0) >= 2.5 and _text(request.tradeMode, "buy").lower() == "buy":
                risk += 6.0
            if (candle.minuteTrendRate30 or 0.0) <= -2.5 and _text(request.tradeMode, "buy").lower() == "sell":
                risk += 5.0

        if request.fiftyTwoWeekHighPrice and request.fiftyTwoWeekLowPrice and request.currentPrice:
            position_percent = band_position_percent(
                request.currentPrice,
                request.fiftyTwoWeekLowPrice,
                request.fiftyTwoWeekHighPrice,
            )
            if position_percent >= 80 and _text(request.tradeMode, "buy").lower() == "buy":
                risk += 8.0
            if position_percent <= 25 and _text(request.tradeMode, "buy").lower() == "sell":
                risk += 5.0

        if request.operatingProfitMargin is not None and request.operatingProfitMargin < 5:
            risk += 6.0

        position = request.positionContext
        if position is not None:
            if position.hasHolding and (position.unrealizedProfitRate or 0.0) <= -7.0:
                risk += 6.0
            if (position.recentBuyCount or 0) >= 2 and _text(request.tradeMode, "buy").lower() == "buy":
                risk += 4.0
            if (position.recentSellCount or 0) >= 2 and _text(request.tradeMode, "buy").lower() == "sell":
                risk += 3.0

        trade_mode = _text(request.tradeMode, "buy").lower()
        if trade_mode == "buy" and change_rate >= 3.0:
            risk += 8.0
        if trade_mode == "sell" and change_rate <= -3.0:
            risk += 7.0

        return clamp_int(risk, 15, 95)

    def _trade_headline(self, trade_mode: str, risk_score: int) -> str:
        mode_label = "매수" if trade_mode.lower() == "buy" else "매도"
        if risk_score >= 75:
            return f"잠시만요! {mode_label} 전에 위험 신호가 감지되었습니다."
        if risk_score >= 55:
            return f"{mode_label} 전에 변동성과 뉴스 흐름을 한 번 더 확인해 보세요."
        return f"현재 기준으로는 {mode_label} 판단에 필요한 핵심 신호가 비교적 안정적입니다."

    def _trade_badge_label(self, trade_mode: str) -> str:
        return "매수 검토" if trade_mode.lower() == "buy" else "매도 검토"

    def _trade_order_decision(
        self,
        request: TradeGenerateRequest,
        trade_mode: str,
        risk_score: int,
    ) -> str:
        order_price = request.orderPrice
        quantity = request.quantity or 0
        price_note = ""
        if order_price:
            price_note = f"주문가 {order_price:,}원"
        elif request.currentPrice:
            price_note = f"현재가 {request.currentPrice:,}원"

        quantity_note = f", 수량 {quantity:,}주 기준으로" if quantity > 0 else " 기준으로"
        mode_note = "진입" if trade_mode == "buy" else "정리"

        if risk_score >= 75:
            return (
                f"{price_note}{quantity_note} {mode_note} 부담이 큰 구간입니다. "
                "실제 주문 전 예상 체결가와 주문 가능 여부를 다시 확인한 뒤 진행하세요."
            ).strip()
        if risk_score >= 55:
            return (
                f"{price_note}{quantity_note} 체결 부담이 다소 있는 편입니다. "
                "한 번에 주문하기보다 가격 움직임을 한 번 더 확인해보세요."
            ).strip()
        return (
            f"{price_note}{quantity_note} 현재 조건에서는 무리한 신호가 크지 않습니다. "
            "실제 주문 전 예상 체결가와 주문 가능 여부를 확인한 뒤 진행하세요."
        ).strip()

    def _trade_flow_summary(self, request: TradeGenerateRequest, news_items: list[ProcessedNews]) -> str:
        candle = request.candleMetrics
        parts: list[str] = []

        if candle is not None and candle.minuteTrendRate30 is not None:
            parts.append(f"최근 30분 추세는 {candle.minuteTrendRate30:+.1f}%입니다.")
        elif request.changeRate is not None:
            parts.append(f"당일 주가 흐름은 {request.changeRate:+.1f}% 수준입니다.")

        volume_ratio = None
        if candle is not None:
            volume_ratio = candle.latestMinuteVolumeRatio or candle.latestDailyVolumeRatio
        if volume_ratio is not None:
            parts.append(f"거래량은 평소 대비 {volume_ratio:.1f}배 수준으로 확인됩니다.")

        if news_items:
            lead = news_items[0]
            tone = "우호적" if lead.sentiment == POSITIVE else "보수적" if lead.sentiment == NEGATIVE else "중립적"
            parts.append(f"최근 뉴스 톤은 {tone}이며 핵심 이슈는 {lead.category}입니다.")

        if not parts:
            return "최근 체결 강도와 거래량을 기준으로 단기 흐름을 점검했습니다."

        return " ".join(parts[:3])

    def _trade_risk_summary(
        self,
        request: TradeGenerateRequest,
        risk_score: int,
        news_items: list[ProcessedNews],
    ) -> str:
        notes: list[str] = []
        candle = request.candleMetrics

        if risk_score >= 75:
            notes.append("현재 주문 리스크는 높은 편입니다.")
        elif risk_score >= 55:
            notes.append("현재 주문 리스크는 중간 이상입니다.")
        else:
            notes.append("현재 주문 리스크는 관리 가능한 범위입니다.")

        if candle is not None and candle.intradayRangeRate is not None:
            notes.append(f"장중 변동폭은 {candle.intradayRangeRate:.1f}%입니다.")

        if request.fiftyTwoWeekHighPrice and request.fiftyTwoWeekLowPrice and request.currentPrice:
            position_percent = band_position_percent(
                request.currentPrice,
                request.fiftyTwoWeekLowPrice,
                request.fiftyTwoWeekHighPrice,
            )
            if position_percent >= 80:
                notes.append("52주 가격 밴드 상단에 가까워 추격 진입 부담이 있습니다.")
            elif position_percent <= 25:
                notes.append("52주 가격 밴드 하단권이라 반등 지속 여부를 더 확인할 필요가 있습니다.")

        if news_items and news_items[0].sentiment == NEGATIVE:
            notes.append(f"최근 뉴스에서는 {news_items[0].category} 관련 경계 신호가 보입니다.")

        return " ".join(notes[:3])

    def _trade_ai_opinion(
        self,
        request: TradeGenerateRequest,
        risk_score: int,
        news_items: list[ProcessedNews],
    ) -> str:
        trade_mode = _text(request.tradeMode, "buy").lower()
        action = self._trade_action(trade_mode, risk_score)
        stock_name = _stock_name(request.stockCode, request.stockName)

        if action == "WAIT":
            return f"{stock_name} 주문은 지금 바로 체결하기보다 한 템포 쉬고 가격과 뉴스 흐름을 다시 확인하는 편이 낫습니다."
        if action == "REVIEW":
            return f"{stock_name} 주문은 가능하지만 분할 접근이나 가격 재확인이 더 안전한 구간입니다."
        return self._trade_advice(request=request, risk_score=risk_score, news_items=news_items)

    def _trade_advice(self, request: TradeGenerateRequest, risk_score: int, news_items: list[ProcessedNews]) -> str:
        trade_mode = _text(request.tradeMode, "buy").lower()
        holding_ratio = request.holdingRatio or 0.0
        position = request.positionContext
        candle = request.candleMetrics
        leading_news = news_items[0].summary if news_items else "최근 뉴스 영향이 제한적이어서 가격 흐름과 주문 조건을 함께 보는 편이 좋습니다."

        position_note = ""
        if position is not None and position.hasHolding:
            quantity = position.holdingQuantity or 0
            avg_price = position.averagePrice or 0
            pnl = position.unrealizedProfitRate
            if pnl is None:
                position_note = f"현재 {quantity:,}주를 보유 중입니다."
            else:
                position_note = f"현재 {quantity:,}주를 평균 {avg_price:,}원에 보유 중이며 평가손익률은 {pnl:+.1f}% 수준입니다."

        volatility_note = ""
        if candle is not None and candle.intradayRangeRate is not None:
            volatility_note = f" 최근 장중 변동폭은 약 {candle.intradayRangeRate:.1f}%입니다."

        if risk_score >= 75:
            return (
                f"포트폴리오 내 해당 종목 비중이 {holding_ratio * 100:.0f}%라면 진입 규모를 줄이고, "
                f"뉴스 방향성과 호가 흐름을 다시 확인하는 편이 안전합니다.{volatility_note} "
                f"{position_note} {leading_news}"
            ).strip()
        if risk_score >= 55:
            return (
                "단기 변동성이 확대된 구간입니다. 한 번에 체결하기보다 분할로 접근하고, "
                f"최근 기사에서 가장 영향력이 큰 이슈는 '{news_items[0].category if news_items else '시장 변동성'}'입니다. "
                f"{position_note}"
            ).strip()
        return (
            "뉴스와 가격 흐름이 크게 충돌하지 않는 구간입니다. "
            + ("지정가로 천천히 진입하는 전략이 유효합니다." if trade_mode == "buy" else "체결 후 목표 수익 구간을 미리 정하는 편이 좋습니다.")
            + (f" {position_note}" if position_note else "")
        ).strip()

    def _trade_action(self, trade_mode: str, risk_score: int) -> str:
        if risk_score >= 75:
            return "WAIT"
        if risk_score >= 55:
            return "REVIEW"
        return "BUY" if trade_mode.lower() == "buy" else "SELL"

    def _shortform_attention_score(self, request: ShortformGenerateRequest) -> int:
        score = 40
        if request.official:
            score += 15
        if request.viewCount:
            score += min(int(request.viewCount / 150), 20)
        if request.likeCount:
            score += min(int(request.likeCount / 20), 15)
        if request.durationSeconds:
            if 20 <= request.durationSeconds <= 90:
                score += 8
        return clamp_int(score, 20, 95)

    def _shortform_price_badge(self, request: ShortformGenerateRequest) -> str:
        candle = request.candleMetrics
        if candle and candle.minuteTrendRate30 is not None:
            return f"{candle.minuteTrendRate30:+.1f}%"
        return f"{(request.changeRate or 0.0):+.1f}%"

    def _shortform_price_description(self, request: ShortformGenerateRequest) -> str:
        candle = request.candleMetrics
        current_price = request.currentPrice or 0
        if candle and candle.intradayRangeRate is not None:
            return (
                f"현재가 {current_price:,}원 기준이며 최근 장중 변동폭은 {candle.intradayRangeRate:.1f}%입니다. "
                + ("짧은 반등 흐름이 유지되고 있습니다." if (request.changeRate or 0.0) >= 0 else "단기 흔들림에 주의가 필요합니다.")
            )
        return (
            f"현재가 {current_price:,}원 기준이며 전일 대비 {(request.changeRate or 0.0):+.1f}%입니다. "
            + ("가격 흐름이 비교적 양호합니다." if (request.changeRate or 0.0) >= 0 else "단기 변동성이 남아 있습니다.")
        )

    def _shortform_meta_description(self, request: ShortformGenerateRequest) -> str:
        parts: list[str] = []
        if request.title:
            parts.append(f"제목은 '{request.title}'입니다.")
        if request.durationSeconds:
            parts.append(f"길이는 약 {request.durationSeconds}초입니다.")
        if request.viewCount is not None or request.likeCount is not None:
            parts.append(
                f"조회수 {request.viewCount or 0:,}회, 좋아요 {request.likeCount or 0:,}개 수준입니다."
            )
        if request.positionContext is not None and request.positionContext.hasHolding:
            parts.append("보유 종목 관점에서 후속 리포트 확인 가치가 높습니다.")
        return " ".join(parts) or "영상 메타 정보가 아직 충분하지 않습니다."

    def _stock_opinion(
        self,
        request: StockDetailGenerateRequest,
        news_items: list[ProcessedNews],
        position_percent: int,
    ) -> tuple[str, float]:
        news_signal = sum(sentiment_weight(item.sentiment) * item.impact_score for item in news_items) / 55.0
        flow_total = ((request.foreignNetBuyQuantity or 0) + (request.institutionNetBuyQuantity or 0)) / 100_000.0
        flow_signal = clamp_float(flow_total, -1.2, 1.2)

        margin_signal = 0.0
        if request.operatingProfitMargin is not None:
            margin_signal = clamp_float(request.operatingProfitMargin / 12.0, -1.5, 1.5)

        valuation_signal = 0.0
        if request.per is not None:
            if request.per <= 12:
                valuation_signal += 0.8
            elif request.per >= 25:
                valuation_signal -= 0.7
        if request.pbr is not None:
            if request.pbr <= 1.2:
                valuation_signal += 0.6
            elif request.pbr >= 2.5:
                valuation_signal -= 0.5

        band_signal = 0.0
        if position_percent <= 30:
            band_signal += 0.9
        elif position_percent >= 75:
            band_signal -= 0.7

        candle_signal = 0.0
        candle = request.candleMetrics
        if candle is not None:
            if candle.dailyTrendRate20 is not None:
                candle_signal += clamp_float(candle.dailyTrendRate20 / 12.0, -1.0, 1.0)
            if candle.latestDailyVolumeRatio is not None and candle.latestDailyVolumeRatio >= 1.5:
                candle_signal += 0.2
            if candle.intradayRangeRate is not None:
                candle_signal -= min(candle.intradayRangeRate / 10.0, 0.8)

        position_signal = 0.0
        position = request.positionContext
        if position is not None and position.hasHolding and position.unrealizedProfitRate is not None:
            if position.unrealizedProfitRate <= -8:
                position_signal -= 0.35
            elif position.unrealizedProfitRate >= 12:
                position_signal -= 0.15

        volatility_penalty = min(abs(request.changeRate or 0.0) / 6.0, 1.0)
        total_score = news_signal + flow_signal + margin_signal + valuation_signal + band_signal + candle_signal + position_signal - volatility_penalty

        if total_score >= 1.3:
            upside = clamp_float(8.0 + total_score * 8.0 + (50 - position_percent) * 0.15, 4.0, 30.0)
            return "BUY", upside
        if total_score <= -0.9:
            upside = clamp_float(-6.0 + total_score * 7.0, -22.0, -3.0)
            return "SELL", upside
        upside = clamp_float(total_score * 5.0 + (45 - position_percent) * 0.1, -6.0, 12.0)
        return "HOLD", upside

    def _stock_header_title(self, request: StockDetailGenerateRequest, opinion: str, news_items: list[ProcessedNews]) -> str:
        top_category = news_items[0].category if news_items else "시장 변동성"
        stock_name = _stock_name(request.stockCode, request.stockName)
        sector = _text(request.sector, "해당 업종")
        if opinion == "BUY":
            return f"{sector} 모멘텀과 {top_category} 개선이 맞물린 구간"
        if opinion == "SELL":
            return f"{stock_name}는 {top_category} 부담이 커진 구간"
        return f"{stock_name}, {top_category} 확인이 필요한 중립 구간"

    def _investment_summary(
        self,
        request: StockDetailGenerateRequest,
        opinion: str,
        upside_rate: float,
        news_items: list[ProcessedNews],
    ) -> str:
        stock_name = _stock_name(request.stockCode, request.stockName)
        lead_summary = news_items[0].summary if news_items else "최근 뉴스 흐름은 제한적입니다."
        position = request.positionContext
        position_note = ""
        if position is not None and position.hasHolding and position.unrealizedProfitRate is not None:
            position_note = f" 현재 보유 수익률은 {position.unrealizedProfitRate:+.1f}% 수준입니다."

        if opinion == "BUY":
            return (
                f"현재가 {(request.currentPrice or 0):,}원 기준으로 밸류에이션 부담이 과도하지 않고, "
                f"수급과 뉴스 흐름이 우호적입니다. {lead_summary}{position_note}"
            )
        if opinion == "SELL":
            return (
                f"단기 기대 수익보다 변동성 부담이 커 보입니다. 목표 기대수익률은 {upside_rate:.1f}% 수준이며 "
                f"최근 핵심 이슈는 '{news_items[0].category if news_items else '시장 변동성'}'입니다.{position_note}"
            )
        return (
            f"{stock_name}의 추가 상승 여력은 {upside_rate:.1f}% 수준으로 제한적입니다. "
            f"실적과 뉴스 이벤트를 함께 확인하며 비중을 조절하는 전략이 적절합니다.{position_note}"
        )

    def _growth_drivers(self, request: StockDetailGenerateRequest, news_items: list[ProcessedNews]) -> list[str]:
        drivers: list[str] = []
        if request.operatingProfitMargin is not None:
            if request.operatingProfitMargin >= 10:
                drivers.append(f"영업이익률 {request.operatingProfitMargin:.1f}%로 수익성 방어력이 확인됩니다.")
            else:
                drivers.append(f"영업이익률 {request.operatingProfitMargin:.1f}% 수준으로 추가 개선 여부가 중요합니다.")

        flow_total = (request.foreignNetBuyQuantity or 0) + (request.institutionNetBuyQuantity or 0)
        if flow_total:
            drivers.append(
                f"외국인·기관 수급 합계가 {flow_total:+,}주로 집계되어 "
                + ("수급 지지가 이어지고 있습니다." if flow_total > 0 else "차익 실현 압력이 관찰됩니다.")
            )

        candle = request.candleMetrics
        if candle is not None:
            if candle.dailyTrendRate20 is not None:
                drivers.append(f"최근 20일 누적 추세는 {candle.dailyTrendRate20:+.1f}%입니다.")
            elif candle.dailyTrendRate5 is not None:
                drivers.append(f"최근 5일 단기 추세는 {candle.dailyTrendRate5:+.1f}%입니다.")

            if candle.latestDailyVolumeRatio is not None and candle.latestDailyVolumeRatio >= 1.4:
                drivers.append(f"최근 거래량이 평시 대비 {candle.latestDailyVolumeRatio:.1f}배 수준으로 확대됐습니다.")

        for item in news_items:
            if len(drivers) >= 3:
                break
            drivers.append(f"{item.category}: {item.summary}")

        if not drivers:
            drivers.append("현재 데이터와 뉴스만으로는 뚜렷한 성장 동력을 특정하기 어렵습니다.")
        return drivers[:3]

    def _build_annual_revenue_points(
        self,
        request: StockDetailGenerateRequest,
        news_items: list[ProcessedNews],
    ) -> list[AnnualRevenuePoint]:
        actual_revenues = sorted(
            [item for item in request.annualRevenues if item.revenue > 0],
            key=lambda item: item.year,
        )
        if not actual_revenues:
            return []

        points = [
            AnnualRevenuePoint(
                year=item.year,
                revenue=self._to_trillion_won(item.revenue),
                isEstimate=False,
            )
            for item in actual_revenues
        ]
        estimate_year = actual_revenues[-1].year + 1
        estimate_revenue = self._estimate_next_year_revenue(
            actual_revenues=actual_revenues,
            request=request,
            news_items=news_items,
        )
        points.append(
            AnnualRevenuePoint(
                year=estimate_year,
                revenue=self._to_trillion_won(estimate_revenue),
                isEstimate=True,
            )
        )
        return points

    def _estimate_next_year_revenue(
        self,
        actual_revenues: list[AnnualRevenueInput],
        request: StockDetailGenerateRequest,
        news_items: list[ProcessedNews],
    ) -> int:
        latest_revenue = actual_revenues[-1].revenue
        growth_rates: list[float] = []
        for previous, current in zip(actual_revenues, actual_revenues[1:]):
            if previous.revenue <= 0:
                continue
            growth_rates.append((current.revenue - previous.revenue) / previous.revenue)

        if not growth_rates:
            base_growth = 0.03
        elif len(growth_rates) == 1:
            base_growth = growth_rates[0]
        else:
            weighted_sum = 0.0
            weight_total = 0.0
            for index, growth in enumerate(growth_rates, start=1):
                weighted_sum += growth * index
                weight_total += index
            base_growth = weighted_sum / weight_total if weight_total else growth_rates[-1]

        margin_adjustment = 0.0
        if request.operatingProfitMargin is not None:
            if request.operatingProfitMargin >= 15:
                margin_adjustment += 0.015
            elif request.operatingProfitMargin >= 8:
                margin_adjustment += 0.0075
            elif request.operatingProfitMargin < 5:
                margin_adjustment -= 0.0125

        positive_news = sum(1 for item in news_items if item.sentiment == POSITIVE)
        negative_news = sum(1 for item in news_items if item.sentiment == NEGATIVE)
        news_adjustment = clamp_float((positive_news - negative_news) * 0.01, -0.02, 0.02)

        final_growth = clamp_float(base_growth + margin_adjustment + news_adjustment, -0.15, 0.25)
        estimated_revenue = int(round(latest_revenue * (1 + final_growth)))
        return max(estimated_revenue, 0)

    def _to_trillion_won(self, revenue: int | None) -> float:
        if not revenue or revenue <= 0:
            return 0.0
        return round(revenue / 1_000_000_000_000, 1)

    def _format_growth_rate(self, value: float) -> str:
        return f"{value:+.1f}%"

    def _growth_view(
        self,
        request: StockDetailGenerateRequest,
        opinion: str,
        growth_drivers: list[str],
        annual_revenue_points: list[AnnualRevenuePoint],
    ) -> str:
        stock_name = _stock_name(request.stockCode, request.stockName)
        if len(annual_revenue_points) < 2:
            return growth_drivers[0]

        actual_points = [point for point in annual_revenue_points if not point.isEstimate]
        estimate_point = next((point for point in annual_revenue_points if point.isEstimate), None)

        if len(actual_points) < 2:
            return growth_drivers[0]

        yoy_parts: list[str] = []
        growth_rates: list[float] = []
        for previous, current in zip(actual_points, actual_points[1:]):
            if previous.revenue <= 0:
                continue
            growth_rate = ((current.revenue - previous.revenue) / previous.revenue) * 100.0
            growth_rates.append(growth_rate)
            yoy_parts.append(
                f"{str(previous.year)[-2:]}->{str(current.year)[-2:]}년 {self._format_growth_rate(growth_rate)}"
            )

        estimate_growth_text = ""
        estimate_growth_rate: float | None = None
        if estimate_point is not None and actual_points[-1].revenue > 0:
            estimate_growth_rate = ((estimate_point.revenue - actual_points[-1].revenue) / actual_points[-1].revenue) * 100.0
            yoy_parts.append(
                f"{str(actual_points[-1].year)[-2:]}->{str(estimate_point.year)[-2:]}년(E) {self._format_growth_rate(estimate_growth_rate)}"
            )
            estimate_growth_text = (
                f"{estimate_point.year}년 예상 매출은 {estimate_point.revenue:.1f}조원으로 "
                f"전년 대비 {self._format_growth_rate(estimate_growth_rate)} 수준입니다. "
            )

        trend_label = "완만한 성장"
        if growth_rates and all(rate > 0 for rate in growth_rates):
            trend_label = "우상향 성장"
        elif growth_rates and any(rate < 0 for rate in growth_rates):
            trend_label = "변동성 동반 성장"

        estimate_comment = ""
        if estimate_growth_rate is not None:
            if estimate_growth_rate >= 8:
                estimate_comment = "추정치 기준 성장 모멘텀이 이어질 가능성이 있습니다."
            elif estimate_growth_rate >= 0:
                estimate_comment = "추정치 기준 완만한 성장세가 이어지는 흐름입니다."
            else:
                estimate_comment = "추정치 기준 내년 성장 둔화 가능성도 함께 열어둘 필요가 있습니다."
        elif opinion == "BUY":
            estimate_comment = "최근 흐름은 성장 기대를 유지하는 쪽에 가깝습니다."
        elif opinion == "SELL":
            estimate_comment = "성장 추세보다 단기 부담 요인 점검이 더 중요합니다."
        else:
            estimate_comment = "성장성과 리스크를 함께 확인할 필요가 있습니다."

        return (
            f"{stock_name}의 매출은 "
            f"{actual_points[0].year}년 {actual_points[0].revenue:.1f}조원에서 "
            f"{actual_points[-1].year}년 {actual_points[-1].revenue:.1f}조원으로 {trend_label} 흐름을 보였습니다. "
            f"{', '.join(yoy_parts)}. "
            f"{estimate_growth_text}"
            f"{estimate_comment} {growth_drivers[0]}"
        ).strip()

    def _risk_checks(self, request: StockDetailGenerateRequest, news_items: list[ProcessedNews]) -> list[RiskCheckItem]:
        negative_news = sum(1 for item in news_items if normalize_sentiment(item.sentiment) == NEGATIVE)
        change_rate = abs(request.changeRate or 0.0)
        candle = request.candleMetrics
        market_volatility = 30 + change_rate * 8 + negative_news * 10
        if candle is not None:
            market_volatility += (candle.averageDailyRangeRate or 0.0) * 1.4
            market_volatility += (candle.intradayRangeRate or 0.0) * 0.8
        market_volatility = clamp_int(market_volatility, 20, 92)

        if request.operatingProfitMargin is None:
            earnings_confidence = 55
        elif request.operatingProfitMargin < 5:
            earnings_confidence = 72
        elif request.operatingProfitMargin < 10:
            earnings_confidence = 58
        else:
            earnings_confidence = 34
        if request.per is not None and request.per > 22:
            earnings_confidence = clamp_int(earnings_confidence + 8, 20, 92)

        competition = 48
        sector = _text(request.sector).lower()
        if sector and any(keyword in sector for keyword in ("semiconductor", "반도체", "platform", "internet", "software")):
            competition += 12
        if any(item.category == "경쟁 이슈" for item in news_items):
            competition += 15
        competition = clamp_int(competition, 20, 92)

        return [
            RiskCheckItem(
                title="시장 변동성",
                levelLabel=descriptive_risk_level(market_volatility),
                score=market_volatility,
                description="단기 등락률과 캔들 기반 변동폭, 부정 뉴스 비중을 함께 반영한 민감도입니다.",
            ),
            RiskCheckItem(
                title="실적 신뢰도",
                levelLabel=descriptive_risk_level(earnings_confidence),
                score=earnings_confidence,
                description="영업이익률과 밸류에이션 지표를 기준으로 실적 체력의 안정성을 평가했습니다.",
            ),
            RiskCheckItem(
                title="경쟁 강도",
                levelLabel=descriptive_risk_level(competition),
                score=competition,
                description="섹터 경쟁 강도와 최근 경쟁 관련 뉴스 흐름을 함께 반영했습니다.",
            ),
        ]

    def _valuation_insight(self, position_percent: int, opinion: str) -> str:
        if position_percent <= 25:
            return "52주 밴드 하단에 가까워 가격 부담은 낮지만 반등 재료 확인이 필요합니다."
        if position_percent >= 75:
            return "52주 밴드 상단 부근으로 단기 기대가 주가에 상당 부분 반영된 구간입니다."
        if opinion == "BUY":
            return "밴드 중단 이하에서 거래되고 있어 추가 상승 여력을 검토할 만한 구간입니다."
        return "52주 밴드 중간 영역으로, 뉴스와 실적 이벤트가 추가 방향성을 결정할 가능성이 높습니다."

    def _generated_at_iso(self) -> str:
        return datetime.now().isoformat(timespec="seconds")

    def _generated_at_label(self) -> str:
        return datetime.now().strftime("%Y.%m.%d %H:%M 기준 분석")

    def _cache_key(self, report_type: str, payload: dict[str, object]) -> str:
        encoded = json.dumps({"reportType": report_type, "payload": payload}, sort_keys=True, ensure_ascii=False)
        return hashlib.sha256(encoded.encode("utf-8")).hexdigest()


@lru_cache(maxsize=1)
def get_report_service() -> ReportService:
    return ReportService()
