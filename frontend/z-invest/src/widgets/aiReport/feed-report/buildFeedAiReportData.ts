import type { ShortformAiReportResponse } from "@/shared/api/ai-report";
import { samsungFeedAiReportMock } from "./mockAiReport";
import type { FeedAiReportData } from "./types";

const SHORTFORM_BEGINNER_ANALYSIS_TITLE = "종목 심층 분석 (초보자용)";
const SHORTFORM_RISK_NEWS_TITLE = "최신 뉴스 & 리스크";

interface BuildFeedAiReportDataOptions {
  reportData?: ShortformAiReportResponse;
  stockName?: string;
  stockCode?: string;
  videoSummaries?: readonly string[];
  sttStatus?: string;
}

function getFallbackVideoSummaryText(sttStatus?: string) {
  if (sttStatus === "PENDING") {
    return "AI 영상 요약을 생성 중입니다.";
  }

  if (sttStatus === "FAILED") {
    return "AI 영상 요약을 불러오지 못했습니다.";
  }

  return "AI 영상 요약 데이터가 아직 없습니다.";
}

function buildStockLabel(stockName?: string, stockCode?: string) {
  if (stockName && stockCode) {
    return `${stockName} (${stockCode})`;
  }

  if (stockName) {
    return stockName;
  }

  if (stockCode) {
    return stockCode;
  }

  return samsungFeedAiReportMock.stockLabel;
}

function buildCtaText(
  stockName?: string,
  stockCode?: string,
  stockLabel?: string,
) {
  const normalizedStockName =
    stockName?.trim() ||
    stockLabel?.split(" (")[0]?.trim() ||
    stockCode?.trim() ||
    samsungFeedAiReportMock.stockLabel.split(" (")[0]?.trim() ||
    "이 종목";

  return `${normalizedStockName} 소액 투자하기`;
}

function filterIndicatorCards(
  cards: FeedAiReportData["indicatorCards"] | undefined,
) {
  return (cards ?? []).filter((card) => !card.title.includes("숏폼 반응"));
}

export function buildFeedAiReportData({
  reportData,
  stockName,
  stockCode,
  videoSummaries = [],
  sttStatus,
}: BuildFeedAiReportDataOptions): FeedAiReportData {
  const normalizedVideoSummaries = videoSummaries
    .map((summary) => summary.trim())
    .filter(Boolean);

  return {
    reportTitle: reportData?.reportTitle ?? samsungFeedAiReportMock.reportTitle,
    stockLabel:
      reportData?.stockLabel ?? buildStockLabel(stockName, stockCode),
    videoSummary:
      normalizedVideoSummaries.length > 0
        ? normalizedVideoSummaries.map((text) => ({ text }))
        : [{ text: getFallbackVideoSummaryText(sttStatus) }],
    beginnerAnalysisTitle: SHORTFORM_BEGINNER_ANALYSIS_TITLE,
    indicatorCards:
      filterIndicatorCards(reportData?.indicatorCards).length > 0
        ? filterIndicatorCards(reportData?.indicatorCards)
        : filterIndicatorCards(samsungFeedAiReportMock.indicatorCards),
    riskNewsTitle: SHORTFORM_RISK_NEWS_TITLE,
    riskNews:
      reportData?.riskNews && reportData.riskNews.length > 0
        ? reportData.riskNews
        : samsungFeedAiReportMock.riskNews,
    ctaText: buildCtaText(stockName, stockCode, reportData?.stockLabel),
  };
}
