// 주식 거래 관련 API 예시
import axios from "@/shared/api/axios";

export const tradeStock = async (payload: any) => {
  // 실제 API 엔드포인트로 교체 필요
  const { data } = await axios.post(`/stocks/trade`, payload);
  return data;
};
