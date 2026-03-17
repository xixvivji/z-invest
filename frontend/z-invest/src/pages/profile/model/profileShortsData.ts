export type ShortCard = {
  id: string;
  views: string;
  thumbnail: string;
  title: string;
  author: string;
  authorImage: string;
  price: string;
  status: "up" | "down" | "same";
};

export const myShorts: ShortCard[] = [
  {
    id: "mine-1",
    views: "12.5K",
    thumbnail: "/images/thumb1.png",
    title: "삼성전자 장기투자 전략 공개",
    author: "주식요정",
    authorImage: "/images/profile1.png",
    price: "78,500",
    status: "up",
  },
  {
    id: "mine-2",
    views: "8.2K",
    thumbnail: "/images/thumb2.png",
    title: "반도체 반등 타이밍 지금일까?",
    author: "차트헌터",
    authorImage: "/images/profile1.png",
    price: "132,000",
    status: "same",
  },
  {
    id: "mine-3",
    views: "24K",
    thumbnail: "/images/thumb3.png",
    title: "2차전지 조정장 대응법",
    author: "투자메이트",
    authorImage: "/images/profile1.png",
    price: "245,500",
    status: "down",
  },
  {
    id: "mine-4",
    views: "6.7K",
    thumbnail: "/images/thumb4.png",
    title: "배당주 포트폴리오 구성 팁",
    author: "배당연구소",
    authorImage: "/images/profile1.png",
    price: "51,200",
    status: "up",
  },
  {
    id: "mine-5",
    views: "5.1K",
    thumbnail: "/images/thumb5.png",
    title: "시장 심리 읽는 법",
    author: "심리트레이더",
    authorImage: "/images/profile1.png",
    price: "128,300",
    status: "same",
  },
  {
    id: "mine-6",
    views: "3.9K",
    thumbnail: "/images/thumb6.png",
    title: "장기투자 계좌 운영 기록",
    author: "투자기록러",
    authorImage: "/images/profile1.png",
    price: "96,800",
    status: "up",
  },
];

export const likedShorts: ShortCard[] = [
  {
    id: "liked-1",
    views: "9.8K",
    thumbnail: "/images/thumb1.png",
    title: "미국 증시 체크포인트 3가지",
    author: "월가브리핑",
    authorImage: "/images/profile1.png",
    price: "604.10",
    status: "up",
  },
  {
    id: "liked-2",
    views: "7.3K",
    thumbnail: "/images/thumb2.png",
    title: "카카오 실적 이후 주가 전망",
    author: "실적체커",
    authorImage: "/images/profile1.png",
    price: "39,850",
    status: "down",
  },
  {
    id: "liked-3",
    views: "5.4K",
    thumbnail: "/images/thumb3.png",
    title: "ETF로 시작하는 분산 투자",
    author: "ETF가이드",
    authorImage: "/images/profile1.png",
    price: "12,430",
    status: "same",
  },
  {
    id: "liked-4",
    views: "1.9K",
    thumbnail: "/images/thumb4.png",
    title: "오늘 시장에서 볼 섹터는?",
    author: "오프닝벨",
    authorImage: "/images/profile1.png",
    price: "88,000",
    status: "up",
  },
];
