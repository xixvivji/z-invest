import axios from "@/shared/api/base";
import type { ApiResponse } from "@/shared/type/api";

const AI_REPORT_TIMEOUT = 30000;
const stockDetailAiReportRequests = new Map<
  string,
  Promise<StockDetailAiReportResponse>
>();

export interface TradeAiReportInsightSection {
  title: string;
  description: string;
}

export interface TradeAiReportDecisionSection extends TradeAiReportInsightSection {
  badgeLabel: string;
}

export interface TradeAiReportRequest {
  stockCode: string;
  tradeMode: "buy" | "sell";
  orderPrice?: number | null;
  quantity?: number;
  holdingRatio?: number;
  forceRefresh?: boolean;
}

export interface TradeAiReportResponse {
  stockCode: string;
  stockName: string;
  reportTitle: string;
  reportSubtitle: string;
  orderDecision: TradeAiReportDecisionSection;
  flowCheck: TradeAiReportInsightSection;
  riskCheck: TradeAiReportInsightSection;
  aiOpinion: TradeAiReportInsightSection;
  recommendedAction: string;
  generatedAt?: string;
}

export interface ShortformAiReportVideoSummaryPoint {
  text: string;
}

export interface ShortformAiReportIndicatorCard {
  title: string;
  subtitle: string;
  valueText: string;
  valueTone: "positive" | "warning";
  description: string;
}

export interface ShortformAiReportRiskNewsItem {
  score: number;
  label: string;
  title: string;
  source: string;
  publishedAt: string;
  tone: "positive" | "negative" | "neutral";
  url?: string;
}

export interface ShortformAiReportResponse {
  reportTitle: string;
  stockLabel: string;
  videoSummary: ShortformAiReportVideoSummaryPoint[];
  beginnerAnalysisTitle: string;
  indicatorCards: ShortformAiReportIndicatorCard[];
  riskNewsTitle: string;
  riskNews: ShortformAiReportRiskNewsItem[];
  ctaText: string;
  generatedAt?: string;
}

export interface StockDetailAiReportHeaderSection {
  stockLabel: string;
  title: string;
  updatedAt: string;
}

export interface StockDetailAiReportInvestmentSummarySection {
  opinion: string;
  targetPrice: number;
  upsideRate: number;
  summary: string;
}

export interface StockDetailAiReportGrowthRevenueBar {
  label: string;
  revenue?: number | null;
  displayValue: string;
  dataType: "actual" | "estimate" | "fallback" | string;
  sourceLabel: string;
}

export interface StockDetailAiReportGrowthRevenueChart {
  subtitle: string;
  unitLabel: string;
  bars: StockDetailAiReportGrowthRevenueBar[];
  estimateNote?: string | null;
}

export interface StockDetailAiReportGrowthAnalysisSection {
  title: string;
  drivers: string[];
  revenueChart: StockDetailAiReportGrowthRevenueChart;
  aiView: string;
}

export interface StockDetailAiReportRiskCheckItem {
  title: string;
  levelLabel: string;
  score: number;
  description: string;
}

export interface StockDetailAiReportLatestNewsItem {
  toneLabel: string;
  title: string;
  source: string;
  publishedAt: string;
  sentiment: string;
  url?: string;
}

export interface StockDetailAiReportPeerComparisonItem {
  name: string;
  metric: string;
  value: number;
  highlighted: boolean;
}

export interface StockDetailAiReportValuationSection {
  currentPositionPercent: number;
  currentPrice: number;
  lowPrice: number;
  highPrice: number;
  insight: string;
}

export interface StockDetailAiReportResponse {
  reportTitle: string;
  header: StockDetailAiReportHeaderSection;
  investmentSummary: StockDetailAiReportInvestmentSummarySection;
  growthAnalysis: StockDetailAiReportGrowthAnalysisSection;
  riskChecks: StockDetailAiReportRiskCheckItem[];
  latestNews: StockDetailAiReportLatestNewsItem[];
  peerComparisons: StockDetailAiReportPeerComparisonItem[];
  valuation: StockDetailAiReportValuationSection;
  generatedAt?: string;
}

export const createTradeAiReport = async (
  payload: TradeAiReportRequest,
): Promise<TradeAiReportResponse> => {
  const { data } = await axios.post<ApiResponse<TradeAiReportResponse>>(
    "/v1/ai-reports/trade",
    payload,
    {
      timeout: AI_REPORT_TIMEOUT,
    },
  );

  return data.data;
};

export const getShortformAiReport = async (
  shortformId: string,
  forceRefresh = false,
): Promise<ShortformAiReportResponse> => {
  const { data } = await axios.get<ApiResponse<ShortformAiReportResponse>>(
    `/v1/ai-reports/shortforms/${shortformId}`,
    {
      params: { forceRefresh },
      timeout: AI_REPORT_TIMEOUT,
    },
  );

  return data.data;
};

export const getStockDetailAiReport = async (
  stockCode: string,
  forceRefresh = false,
): Promise<StockDetailAiReportResponse> => {
  const requestKey = `${stockCode}:${forceRefresh ? "refresh" : "cached"}`;
  const inFlightRequest = stockDetailAiReportRequests.get(requestKey);

  if (inFlightRequest) {
    return inFlightRequest;
  }

  const requestPromise = axios
    .get<ApiResponse<StockDetailAiReportResponse>>(
      `/v1/ai-reports/stocks/${stockCode}`,
      {
        params: { forceRefresh },
        timeout: AI_REPORT_TIMEOUT,
      },
    )
    .then(({ data }) => data.data)
    .finally(() => {
      stockDetailAiReportRequests.delete(requestKey);
    });

  stockDetailAiReportRequests.set(requestKey, requestPromise);

  return requestPromise;
};
