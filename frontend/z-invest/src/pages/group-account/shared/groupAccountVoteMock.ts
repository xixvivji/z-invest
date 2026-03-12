export const groupAccountVoteProposal = {
  proposer: "민수",
  stockName: "대한항공",
  symbol: "KAL",
  shares: 2,
  amountKRW: 48_000,
  submittedAt: "2시간 전 제안됨",
  reason:
    "최근 유가 하락세와 해외 여행 수요 폭증으로 4분기 실적 개선이 기대됩니다. 현재 주가가 저평가 구간이라 판단되어 소액 매수를 제안합니다.",
  approveCount: 2,
  pendingCount: 1,
  aiRiskItems: [
    "환율 변동성에 따른 외화 부채 상환 부담이 존재함",
    "항공유 가격의 단기적 반등 가능성이 리스크 요인임",
    "글로벌 경기 침체 우려로 인한 프리미엄 좌석 수요 확인 필요",
  ],
} as const;

export const groupAccountVoteAvatars = [
  "https://i.pravatar.cc/96?img=12",
  "https://i.pravatar.cc/96?img=32",
  "https://i.pravatar.cc/96?img=45",
] as const;
