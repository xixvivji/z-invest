import base from "./base";

export interface RecentViewedStock {
  recentViewedId: number;
  stockCode: string;
  stockName: string;
  market: string;
  sector: string;
  lastViewedAt: string;
  viewCount: number;
  currentPrice: number;
  changePrice: number;
  changeRate: number;
  changeDirection: "UP" | "DOWN" | "EVEN";
  priceSource: string;
}

export async function getRecentViewedStocks(): Promise<RecentViewedStock[]> {
  const res = await base.get("v1/invest/recent");
  return res.data?.data ?? [];
}

export async function saveRecentViewedStock(stockCode: string) {
  return base.post(`v1/invest/recent/${stockCode}`);
}
