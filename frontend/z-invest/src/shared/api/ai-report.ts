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
