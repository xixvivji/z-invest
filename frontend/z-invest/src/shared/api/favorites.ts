import base from "./base";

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
  const res = await base.get("v1/invest/favorites");
  return res.data?.data ?? [];
}

// 관심종목 추가
export async function addFavorite(stockCode: string) {
  return base.post(`v1/invest/favorites/${stockCode}`);
}

// 관심종목 삭제
export async function removeFavorite(stockCode: string) {
  return base.delete(`v1/invest/favorites/${stockCode}`);
}
