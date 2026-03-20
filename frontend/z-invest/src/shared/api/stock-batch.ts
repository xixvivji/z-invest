import base from "./base";

// 1. 특정 종목 분봉 백필
export async function backfillStockMinute(stockCode: string) {
  const res = await base.post(`/v1/stocks/admin/${stockCode}/backfill/minute`);
  return res.data;
}

// 2. 특정 종목 일봉 백필
export async function backfillStockDaily(stockCode: string) {
  const res = await base.post(`/v1/stocks/admin/${stockCode}/backfill/daily`);
  return res.data;
}

// 3. 코스피 종목 마스터 적재
export async function importKospiMaster() {
  const res = await base.post("/v1/stocks/admin/master/import");
  return res.data;
}

// 4. 펀더멘털 지표 동기화
export async function syncFundamentals() {
  const res = await base.post("/v1/stocks/admin/fundamentals/sync");
  return res.data;
}

// 5. 분봉 백필 실행 (전체/특정 종목)
export async function backfillMinute() {
  const res = await base.post("/v1/stocks/admin/backfill/minute");
  return res.data;
}

// 6. 일봉 백필 실행 (전체/특정 종목)
export async function backfillDaily() {
  const res = await base.post("/v1/stocks/admin/backfill/daily");
  return res.data;
}
