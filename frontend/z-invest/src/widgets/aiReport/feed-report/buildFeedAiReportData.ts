import { samsungFeedAiReportMock } from "./mockAiReport";
import type { FeedAiReportData } from "./types";

interface BuildFeedAiReportDataOptions {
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

export function buildFeedAiReportData({
  videoSummaries = [],
  sttStatus,
}: BuildFeedAiReportDataOptions): FeedAiReportData {
  const normalizedVideoSummaries = videoSummaries
    .map((summary) => summary.trim())
    .filter(Boolean);

  return {
    ...samsungFeedAiReportMock,
    videoSummary:
      normalizedVideoSummaries.length > 0
        ? normalizedVideoSummaries.map((text) => ({ text }))
        : [{ text: getFallbackVideoSummaryText(sttStatus) }],
  };
}
