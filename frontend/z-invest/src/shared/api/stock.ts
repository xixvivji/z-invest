import axios from "axios";

// 1. 종목 검색
export async function searchStocks(query: string) {
  const res = await axios.get("/api/v1/stocks", { params: { query } });
  return res.data;
}

// 2. 종목 상세 조회
export async function getStockDetail(stockCode: string) {
  const res = await axios.get(`/api/v1/stocks/${stockCode}`);
  return res.data;
}

// 3. 현재가 조회
export async function getStockPrice(stockCode: string) {
  const res = await axios.get(`/api/v1/stocks/${stockCode}/price`);
  return res.data;
}

// 4. 차트 조회
export async function getStockCandles(
  stockCode: string,
  interval: "DAILY" | "MINUTE" = "DAILY",
  count: number = 30,
) {
  const res = await axios.get(`/api/v1/stocks/${stockCode}/candles`, {
    params: { interval, count },
  });
  return res.data;
}
