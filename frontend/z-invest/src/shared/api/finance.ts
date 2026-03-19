import axios from "axios";

// 금융망 userKey 조회/자동 발급
export async function getFinanceUserKey() {
  const res = await axios.post("/api/v1/finance/userkey");
  return res.data;
}

// 금융망 연동 현황 조회
export async function getFinanceLinkStatus() {
  const res = await axios.get("/api/v1/finance/me");
  return res.data;
}
