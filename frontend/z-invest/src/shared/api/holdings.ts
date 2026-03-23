import base from "./base";

export interface HoldingApiItem {
  holdingId: number;
  stockCode: string;
  stockName: string;
  sector?: string | null;
  market: string;
  quantity: number;
  averagePrice: number;
  currentPrice: number;
  changePrice: number;
  changeDirection: "UP" | "DOWN" | "EVEN";
  evaluationAmount: number;
  purchaseAmount: number;
  profitLoss: number;
  profitRate: number;
  changeRate: number;
}

export async function getHoldings() {
  const res = await base.get("v1/invest/holdings");
  return res.data as { data?: HoldingApiItem[] };
}
