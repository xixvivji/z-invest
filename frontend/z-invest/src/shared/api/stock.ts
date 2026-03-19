import axios from "axios";

// 1. 종목 검색
export interface StockSearchResult {
  code: string;
  name: string;
}
export async function searchStocks(
  query: string,
): Promise<StockSearchResult[]> {
  const res = await axios.get("/api/v1/stocks", { params: { query } });
  return res.data.items || [];
}

// 2. 종목 상세 조회
export interface StockDetail {
  code: string;
  name: string;
  displayName: string;
  market: string;
  sector: string;
  active: boolean;
  currency: string;
  priceApiAvailable: boolean;
  supportedChartIntervals: string[];
  dailyChartScope: string;
  minuteChartScope: string;
  marketCap: number;
  per: number;
  pbr: number;
  eps: number;
  bps: number;
  fiftyTwoWeekHighPrice: number;
  fiftyTwoWeekLowPrice: number;
  operatingProfitMargin: number;
  previousClosePrice: number;
  tradingValue: number;
  foreignNetBuyQuantity: number;
  institutionNetBuyQuantity: number;
}
export async function getStockDetail(stockCode: string): Promise<StockDetail> {
  const res = await axios.get(`/api/v1/stocks/${stockCode}`);
  return res.data.data;
}

// 3. 현재가 조회
export interface StockPrice {
  code: string;
  name: string;
  currentPrice: number;
  changePrice: number;
  changeDirection: "UP" | "DOWN" | "EVEN";
  changeRate: number;
  openPrice: number;
  highPrice: number;
  lowPrice: number;
  previousClosePrice: number;
  volume: number;
  tradingValue: number;
  foreignNetBuyQuantity: number;
  institutionNetBuyQuantity: number;
  marketCap: number;
  per: number;
  pbr: number;
  eps: number;
  bps: number;
  fiftyTwoWeekHighPrice: number;
  fiftyTwoWeekLowPrice: number;
  source: string;
  asOf: string;
}
export async function getStockPrice(stockCode: string): Promise<StockPrice> {
  const res = await axios.get(`/api/v1/stocks/${stockCode}/price`);
  return res.data.data;
}

// 4. 차트 조회
export interface StockCandle {
  timestamp: string;
  openPrice: number;
  highPrice: number;
  lowPrice: number;
  closePrice: number;
  volume: number;
}
export interface StockCandlesResponse {
  code: string;
  name: string;
  market: string;
  interval: string;
  requestedCount: number;
  candleCount: number;
  source: string;
  FirstCandleAt: string;
  lastCandleAt: string;
  candles: StockCandle[];
}
export async function getStockCandles(
  stockCode: string,
  interval: "DAILY" | "MINUTE" = "DAILY",
  count: number = 30,
): Promise<StockCandlesResponse> {
  const res = await axios.get(`/api/v1/stocks/${stockCode}/candles`, {
    params: { interval, count },
  });
  return res.data.data;
}
