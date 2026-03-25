from __future__ import annotations

from pydantic import BaseModel, Field


class PeerComparisonInput(BaseModel):
    name: str
    metric: str
    value: float
    highlighted: bool = False


class CandleMetricsInput(BaseModel):
    dailyTrendRate5: float | None = None
    dailyTrendRate20: float | None = None
    averageDailyRangeRate: float | None = None
    latestDailyVolumeRatio: float | None = None
    minuteTrendRate30: float | None = None
    intradayRangeRate: float | None = None
    latestMinuteVolumeRatio: float | None = None


class PositionContextInput(BaseModel):
    hasHolding: bool = False
    holdingQuantity: int | None = None
    averagePrice: int | None = None
    unrealizedProfitRate: float | None = None
    recentBuyCount: int | None = None
    recentSellCount: int | None = None
    lastExecutionSide: str | None = ""
    lastExecutionPrice: int | None = None
    lastExecutedAt: str | None = ""


class TradeGenerateRequest(BaseModel):
    stockCode: str | None = ""
    stockName: str | None = ""
    sector: str | None = ""
    tradeMode: str | None = "buy"
    currentPrice: int | None = 0
    orderPrice: int | None = None
    quantity: int | None = None
    holdingRatio: float | None = None
    changeRate: float | None = None
    fiftyTwoWeekHighPrice: int | None = None
    fiftyTwoWeekLowPrice: int | None = None
    operatingProfitMargin: float | None = None
    candleMetrics: CandleMetricsInput | None = None
    positionContext: PositionContextInput | None = None
    forceRefresh: bool = False


class ShortformGenerateRequest(BaseModel):
    shortformId: str | None = ""
    stockCode: str | None = ""
    stockName: str | None = ""
    title: str | None = ""
    aiSummary: str | None = ""
    sttSummary1: str | None = ""
    sttSummary2: str | None = ""
    sttSummary3: str | None = ""
    sector: str | None = ""
    currentPrice: int | None = 0
    changeRate: float | None = None
    foreignNetBuyQuantity: int | None = None
    institutionNetBuyQuantity: int | None = None
    durationSeconds: int | None = None
    likeCount: int | None = None
    viewCount: int | None = None
    official: bool = False
    candleMetrics: CandleMetricsInput | None = None
    positionContext: PositionContextInput | None = None
    forceRefresh: bool = False


class StockDetailGenerateRequest(BaseModel):
    stockCode: str | None = ""
    stockName: str | None = ""
    market: str | None = ""
    sector: str | None = ""
    currentPrice: int | None = 0
    changeRate: float | None = None
    marketCap: int | None = None
    per: float | None = None
    pbr: float | None = None
    eps: int | None = None
    bps: int | None = None
    fiftyTwoWeekHighPrice: int | None = None
    fiftyTwoWeekLowPrice: int | None = None
    operatingProfitMargin: float | None = None
    foreignNetBuyQuantity: int | None = None
    institutionNetBuyQuantity: int | None = None
    candleMetrics: CandleMetricsInput | None = None
    positionContext: PositionContextInput | None = None
    peerComparisons: list[PeerComparisonInput] = Field(default_factory=list)
    annualRevenueSeries: list["AnnualRevenueInput"] = Field(default_factory=list)
    forceRefresh: bool = False


class TradeDecisionSection(BaseModel):
    title: str
    badgeLabel: str
    description: str


class TradeInsightSection(BaseModel):
    title: str
    description: str


class TradeReportResponse(BaseModel):
    stockCode: str
    stockName: str
    reportTitle: str
    reportSubtitle: str
    orderDecision: TradeDecisionSection
    flowCheck: TradeInsightSection
    riskCheck: TradeInsightSection
    aiOpinion: TradeInsightSection
    recommendedAction: str
    generatedAt: str


class VideoSummaryPoint(BaseModel):
    text: str


class IndicatorCard(BaseModel):
    title: str
    subtitle: str
    valueText: str
    valueTone: str
    description: str


class RiskNewsItem(BaseModel):
    score: int
    label: str
    title: str
    source: str
    publishedAt: str
    tone: str
    url: str | None = ""


class ShortformReportResponse(BaseModel):
    reportTitle: str
    stockLabel: str
    videoSummary: list[VideoSummaryPoint]
    beginnerAnalysisTitle: str
    indicatorCards: list[IndicatorCard]
    riskNewsTitle: str
    riskNews: list[RiskNewsItem]
    ctaText: str
    generatedAt: str


class HeaderSection(BaseModel):
    stockLabel: str
    title: str
    updatedAt: str


class InvestmentSummarySection(BaseModel):
    opinion: str
    targetPrice: int
    upsideRate: float
    summary: str


class AnnualRevenueInput(BaseModel):
    fiscalYear: int
    label: str
    revenue: int | None = None
    dataType: str
    sourceLabel: str


class GrowthRevenueBar(BaseModel):
    label: str
    revenue: int | None = None
    displayValue: str
    dataType: str
    sourceLabel: str


class GrowthRevenueChart(BaseModel):
    subtitle: str
    unitLabel: str
    bars: list[GrowthRevenueBar]
    estimateNote: str | None = None


class GrowthAnalysisSection(BaseModel):
    title: str
    drivers: list[str]
    revenueChart: GrowthRevenueChart
    aiView: str


class RiskCheckItem(BaseModel):
    title: str
    levelLabel: str
    score: int
    description: str


class LatestNewsItem(BaseModel):
    toneLabel: str
    title: str
    source: str
    publishedAt: str
    sentiment: str
    url: str


class PeerComparisonItem(BaseModel):
    name: str
    metric: str
    value: float
    highlighted: bool


class ValuationSection(BaseModel):
    currentPositionPercent: int
    currentPrice: int
    lowPrice: int
    highPrice: int
    insight: str


class StockDetailReportResponse(BaseModel):
    reportTitle: str
    header: HeaderSection
    investmentSummary: InvestmentSummarySection
    growthAnalysis: GrowthAnalysisSection
    riskChecks: list[RiskCheckItem]
    latestNews: list[LatestNewsItem]
    peerComparisons: list[PeerComparisonItem]
    valuation: ValuationSection
    generatedAt: str
