import axios from "axios";

// 보유 종목 목록 조회
export async function getHoldings() {
  const res = await axios.get("/api/v1/invest/holdings");
  return res.data;
}
