// 종목 태그 입력 관련 API 예시
import axios from "@/shared/api/axios";

export const fetchStockTags = async (query: string) => {
  // 실제 API 엔드포인트로 교체 필요
  const { data } = await axios.get(`/stocks/tags`, { params: { query } });
  return data;
};
