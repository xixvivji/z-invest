import axios from "axios";

export interface StockFavorite {
  code: string;
  name: string;
}

// 관심종목 목록 조회
export async function getFavorites(): Promise<StockFavorite[]> {
  const res = await axios.get("/api/v1/invest/favorites");
  // res.data.items 또는 res.data.data 등 실제 응답 구조에 맞게 수정 필요
  // 아래는 예시 (items 배열로 반환된다고 가정)
  return res.data.items || [];
}

// 관심종목 추가
export async function addFavorite(stockCode: string) {
  const res = await axios.post(`/api/v1/invest/favorites/${stockCode}`);
  return res.data;
}

// 관심종목 삭제
export async function removeFavorite(stockCode: string) {
  const res = await axios.delete(`/api/v1/invest/favorites/${stockCode}`);
  return res.data;
}
