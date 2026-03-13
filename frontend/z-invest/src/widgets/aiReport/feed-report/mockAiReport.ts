import type { FeedAiReportData } from "./types";

export const samsungFeedAiReportMock: FeedAiReportData = {
  reportTitle: "AI 심층 분석 리포트",
  stockLabel: "삼성전자 (005930.KS)",
  videoSummary: [
    {
      text: "반도체 업황 턴어라운드 및 HBM 수요 증가로 수익성 대폭 개선 전망",
    },
    {
      text: "외국인 및 기관의 강한 매수세 지속, 단기 목표가 상향 리포트 다수.",
    },
    {
      text: "다만, 파운드리 부문의 적자 지속은 단기 리스크 요인으로 작용 가능.",
    },
  ],
  beginnerAnalysisTitle: "종목 심층 분석 (초보자용)",
  indicatorCards: [
    {
      title: "이동평균선 (추세)",
      subtitle: "현재 주가 흐름",
      valueText: "상승 추세",
      valueTone: "positive",
      description:
        "주가가 20일선(단기)과 60일선(중기) 위에 있어 꾸준히 오르는 힘이 강해요.",
    },
    {
      title: "RSI (과열 지표)",
      subtitle: "사람들이 얼마나 샀나?",
      valueText: "68 / 100",
      valueTone: "warning",
      description:
        "70에 가까워요. 단기적으로 너무 많이 사서 약간 쉴 수도(조정) 있어요.",
    },
  ],
  riskNewsTitle: "최신 뉴스 & 리스크",
  riskNews: [
    {
      score: 85,
      label: "영향력",
      title: "엔비디아 HBM 테스트 통과 기대감",
      source: "머니투데이",
      publishedAt: "3시간 전",
      tone: "positive",
    },
    {
      score: -30,
      label: "리스크",
      title: "파운드리 점유율 1위 TSMC와 격차 확대",
      source: "한국경제",
      publishedAt: "5시간 전",
      tone: "negative",
    },
    {
      score: 45,
      label: "영향력",
      title: "외국인 투자자 5거래일 연속 순매수",
      source: "연합인포맥스",
      publishedAt: "어제",
      tone: "positive",
    },
  ],
  ctaText: "삼성전자 소액 투자하기",
};
