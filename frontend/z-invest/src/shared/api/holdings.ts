import base from "./base";

// 보유 종목 목록 조회
export async function getHoldings() {
  const res = await base.get("v1/invest/holdings");
  return res.data;
}
