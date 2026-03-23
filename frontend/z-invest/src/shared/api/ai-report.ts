import axios from "@/shared/api/base";
import type { ApiResponse } from "@/shared/type/api";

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
  tone: "positive" | "negative";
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

export interface StockDetailAiReportGrowthAnalysisSection {
  title: string;
  drivers: string[];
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

export const getShortformAiReport = async (
  shortformId: string,
  forceRefresh = false,
): Promise<ShortformAiReportResponse> => {
  const { data } = await axios.get<ApiResponse<ShortformAiReportResponse>>(
    `/v1/ai-reports/shortforms/${shortformId}`,
    {
      params: { forceRefresh },
    },
  );

  return data.data;
};

export const getStockDetailAiReport = async (
  stockCode: string,
  forceRefresh = false,
): Promise<StockDetailAiReportResponse> => {
  const { data } = await axios.get<ApiResponse<StockDetailAiReportResponse>>(
    `/v1/ai-reports/stocks/${stockCode}`,
    {
      params: { forceRefresh },
    },
  );

  return data.data;
};
