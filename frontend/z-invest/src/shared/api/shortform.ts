import axios from "@/shared/api/base";

// 1. 조회수 증가
export const increaseShortformView = async (shortformId: string) => {
  const { data } = await axios.post(`/shortforms/${shortformId}/view`);
  return data;
};

// 2. 좋아요 토글
export const toggleShortformLike = async (shortformId: string) => {
  const { data } = await axios.post(`/shortforms/${shortformId}/like`);
  return data;
};

// 3. 숏폼 검색
export interface ShortformSearchParams {
  keyword: string;
  sort?: "POPULAR" | "LATEST";
  cursor?: string;
  size?: number;
}

export const searchShortforms = async (params: ShortformSearchParams) => {
  const { data } = await axios.get("/shortforms/search", { params });
  return data;
};

// 4. 숏폼 피드 조회
export interface ShortformFeedParams {
  type: "RECOMMEND" | "FOLLOWING" | "OFFICIAL";
  cursor?: string;
  size?: number;
}

export const fetchShortformFeed = async (params: ShortformFeedParams) => {
  const { data } = await axios.get("/shortforms/feed", { params });
  return data;
};
