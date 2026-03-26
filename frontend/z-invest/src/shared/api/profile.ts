import base from "@/shared/api/base";
import type { ApiResponse } from "@/shared/type/api";

const PROFILES_ENDPOINT = "/v1/profiles";

export interface ProfileAccountSummaryResponse {
  accountNo: string;
  accountName: string;
  accountType: string;
  balance: number;
}

export interface ProfileInvestmentAccountResponse {
  investmentAccountNo: string;
  investmentAccountName: string;
  status: string;
  linkedCashAccountNo: string | null;
  cashBalance?: number;
}

export interface ProfileResponse {
  appUserId: number;
  email: string;
  name: string;
  provider: string;
  profileImageUrl: string | null;
  userKey: string | null;
  userId: string;
  financeLinkStatus: string | null;
  financeLinkedAt: string | null;
  accountCount: number;
  feedCount: number;
  followerCount: number;
  followingCount: number;
  followedByMe: boolean;
  profilePublic: boolean;
  primaryAccount: ProfileAccountSummaryResponse | null;
  investmentAccount?: ProfileInvestmentAccountResponse | null;
  feeDiscountCount?: number;
}

export interface ProfileUpdateRequest {
  name: string;
  profileImageKey: string | null;
  profilePublic: boolean;
}

export interface ProfileImagePresignResponse {
  presignedPutUrl: string;
  s3Key: string;
}

export interface FollowUserResponse {
  appUserId: number;
  userId: string;
  name: string;
  profileImageUrl: string | null;
  followedByMe: boolean;
}

export const getMyProfile = async (): Promise<ApiResponse<ProfileResponse>> => {
  const { data } = await base.get<ApiResponse<ProfileResponse>>(
    `${PROFILES_ENDPOINT}/me`,
  );
  return data;
};

export const updateMyProfile = async (
  request: ProfileUpdateRequest,
): Promise<ApiResponse<void>> => {
  const { data } = await base.put<ApiResponse<void>>(
    `${PROFILES_ENDPOINT}/me`,
    request,
  );
  return data;
};

export const getProfileImagePresignedUrl = async (
  fileName: string,
  contentType: string,
): Promise<ApiResponse<ProfileImagePresignResponse>> => {
  const { data } = await base.post<ApiResponse<ProfileImagePresignResponse>>(
    `${PROFILES_ENDPOINT}/me/profile-image/presigned`,
    { fileName, contentType },
  );
  return data;
};

export const getPublicProfile = async (
  appUserId: number,
): Promise<ApiResponse<ProfileResponse>> => {
  const { data } = await base.get<ApiResponse<ProfileResponse>>(
    `${PROFILES_ENDPOINT}/${appUserId}`,
  );
  return data;
};

export const getFollowers = async (
  appUserId: number,
): Promise<ApiResponse<FollowUserResponse[]>> => {
  const { data } = await base.get<ApiResponse<FollowUserResponse[]>>(
    `${PROFILES_ENDPOINT}/${appUserId}/followers`,
  );
  return data;
};

export const getFollowings = async (
  appUserId: number,
): Promise<ApiResponse<FollowUserResponse[]>> => {
  const { data } = await base.get<ApiResponse<FollowUserResponse[]>>(
    `${PROFILES_ENDPOINT}/${appUserId}/followings`,
  );
  return data;
};

export const searchUsers = async (
  query: string,
): Promise<ApiResponse<FollowUserResponse[]>> => {
  const { data } = await base.get<ApiResponse<FollowUserResponse[]>>(
    `${PROFILES_ENDPOINT}/search`,
    {
      params: { query },
    },
  );
  return data;
};

export const followUser = async (
  appUserId: number,
): Promise<ApiResponse<{ following: boolean }>> => {
  const { data } = await base.post<ApiResponse<{ following: boolean }>>(
    `${PROFILES_ENDPOINT}/${appUserId}/follow`,
  );
  return data;
};

export const unfollowUser = async (
  appUserId: number,
): Promise<ApiResponse<{ following: boolean }>> => {
  const { data } = await base.delete<ApiResponse<{ following: boolean }>>(
    `${PROFILES_ENDPOINT}/${appUserId}/follow`,
  );
  return data;
};
