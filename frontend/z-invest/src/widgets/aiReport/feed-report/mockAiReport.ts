import type { FeedAiReportData } from "./types";

export const loadingFeedAiReportMock: FeedAiReportData = {
  stockName: "종목",
  reportTitle: "AI 심층 분석 리포트",
  stockLabel: "AI가 종목을 분석 중입니다...",

  videoSummary: [
    {
      text: "관련 영상과 시장 반응을 요약하고 있어요",
    },
    {
      text: "핵심 투자 포인트를 추리고 있어요",
    },
    {
      text: "긍정·부정 신호를 분석 중이에요",
    },
  ],

  beginnerAnalysisTitle: "종목 심층 분석",

  indicatorCards: [
    {
      title: "수급 흐름",
      subtitle: "외국인·기관 수급 합산",
      valueText: "분석 중",
      valueTone: "neutral",
      description:
        "외국인·기관 수급 데이터를 분석하고 있어요. 잠시만 기다려 주세요.",
    },
    {
      title: "가격/변동성",
      subtitle: "분봉·일봉 기반 단기 흐름",
      valueText: "분석 중",
      valueTone: "neutral",
      description:
        "현재 주가 흐름과 변동성을 분석하고 있어요. 곧 결과가 표시됩니다.",
    },
  ],

  riskNewsTitle: "최신 뉴스 & 리스크",

  riskNews: [
    {
      score: 0,
      label: "분석 중",
      title: "최근 뉴스 데이터를 수집 중입니다",
      source: "AI 분석",
      publishedAt: "지금",
      tone: "neutral",
    },
    {
      score: 0,
      label: "분석 중",
      title: "긍정·부정 뉴스 영향력을 계산 중입니다",
      source: "AI 분석",
      publishedAt: "지금",
      tone: "neutral",
    },
    {
      score: 0,
      label: "분석 중",
      title: "시장 리스크 신호를 탐지하고 있습니다",
      source: "AI 분석",
      publishedAt: "지금",
      tone: "neutral",
    },
  ],

  ctaText: "AI 분석 결과 생성 중...",
};

export const samsungFeedAiReportMock = loadingFeedAiReportMock;
