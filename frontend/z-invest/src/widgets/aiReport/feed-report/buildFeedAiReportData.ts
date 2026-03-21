import type { ShortformAiReportResponse } from "@/shared/api/ai-report";
import { samsungFeedAiReportMock } from "./mockAiReport";
import type { FeedAiReportData } from "./types";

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
      reportData?.videoSummary && reportData.videoSummary.length > 0
        ? reportData.videoSummary
        : normalizedVideoSummaries.length > 0
          ? normalizedVideoSummaries.map((text) => ({ text }))
          : [{ text: getFallbackVideoSummaryText(sttStatus) }],
    beginnerAnalysisTitle:
      reportData?.beginnerAnalysisTitle ??
      samsungFeedAiReportMock.beginnerAnalysisTitle,
    indicatorCards:
      reportData?.indicatorCards && reportData.indicatorCards.length > 0
        ? reportData.indicatorCards
        : samsungFeedAiReportMock.indicatorCards,
    riskNewsTitle:
      reportData?.riskNewsTitle ?? samsungFeedAiReportMock.riskNewsTitle,
    riskNews:
      reportData?.riskNews && reportData.riskNews.length > 0
        ? reportData.riskNews
        : samsungFeedAiReportMock.riskNews,
    ctaText: reportData?.ctaText ?? samsungFeedAiReportMock.ctaText,
  };
}
