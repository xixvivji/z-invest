import axios from "axios";

// API 응답 예시와 일치하는 타입
export interface StockFavorite {
  favoriteId: number;
  stockCode: string;
  stockName: string;
  market: string;
  sector: string;
  addedAt: string;
  currentPrice: number;
  changePrice: number;
  changeRate: number;
  changeDirection: "UP" | "DOWN" | "EVEN";
  priceSource: string;
}

// 관심종목 목록 조회
export async function getFavorites(): Promise<StockFavorite[]> {
  const res = await axios.get("/api/v1/invest/favorites");
  // 실제 응답은 { data: StockFavorite[] } 구조
  return res.data.data || [];
}

// 관심종목 추가
export async function addFavorite(stockCode: string) {
  const res = await axios.post(`/api/v1/invest/favorites/${stockCode}`);
  return res.data;
}

// 관심종목 삭제
export async function removeFavorite(stockCode: string) {
  const res = await axios.delete(`/api/v1/invest/favorites/${stockCode}`);
  return res.data;
}
