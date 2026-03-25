export interface AiVideoSummaryPoint {
  text: string;
}

export interface AiIndicatorCard {
  title: string;
  subtitle: string;
  valueText: string;
  valueTone: "positive" | "warning" | "neutral";
  description: string;
}

export interface AiRiskNewsItem {
  score: number;
  label: string;
  title: string;
  source: string;
  publishedAt: string;
  tone: "positive" | "negative" | "neutral";
  url?: string;
}

export interface FeedAiReportData {
  reportTitle: string;
  stockName: string;
  stockLabel: string;
  videoSummary: AiVideoSummaryPoint[];
  beginnerAnalysisTitle: string;
  indicatorCards: AiIndicatorCard[];
  riskNewsTitle: string;
  riskNews: AiRiskNewsItem[];
  ctaText: string;
}
