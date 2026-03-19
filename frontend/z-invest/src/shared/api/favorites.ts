import axios from "axios";

// 관심종목 목록 조회
export async function getFavorites() {
  const res = await axios.get("/api/v1/invest/favorites");
  return res.data;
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
