import axios from "@/shared/api/base";
import type {
  ShortformFeedCursorResponse,
  ShortformProfileCursorResponse,
} from "@/entities/shortform/model/shortform";
import type { ApiResponse } from "@/shared/type/api";

// 1. 조회수 증가
export const increaseShortformView = async (shortformId: string) => {
  const { data } = await axios.post(`/v1/shortforms/${shortformId}/view`);
  return data;
};

// 2. 좋아요 토글
export const toggleShortformLike = async (shortformId: string) => {
  const { data } = await axios.post(`/v1/shortforms/${shortformId}/like`);
  return data;
};

export const deleteShortform = async (
  shortformId: string,
): Promise<ApiResponse<void>> => {
  const { data } = await axios.delete<ApiResponse<void>>(
    `/v1/shortforms/${shortformId}`,
  );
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
  const { data } = await axios.get("/v1/shortforms/search", { params });
  return data;
};

// 4. 숏폼 피드 조회
export interface ShortformFeedParams {
  type: "RECOMMEND" | "FOLLOWING" | "OFFICIAL" | "PROFILE";
  cursor?: string;
  size?: number;
  uploaderId?: number;
}

export const fetchShortformFeed = async (
  params: ShortformFeedParams,
): Promise<ApiResponse<ShortformFeedCursorResponse>> => {
  const { data } = await axios.get<ApiResponse<ShortformFeedCursorResponse>>(
    "/v1/shortforms/feed",
    { params },
  );
  return data;
};

export interface ProfileShortformsParams {
  userId: number;
  cursor?: string;
  size?: number;
}

export const fetchUserProfileShortforms = async (
  params: ProfileShortformsParams,
): Promise<ApiResponse<ShortformProfileCursorResponse>> => {
  const { userId, ...queryParams } = params;
  const { data } = await axios.get<ApiResponse<ShortformProfileCursorResponse>>(
    `/v1/users/${userId}/shortforms`,
    { params: queryParams },
  );
  return data;
};

export const fetchMyProfileShortforms = fetchUserProfileShortforms;
