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
  primaryAccount: ProfileAccountSummaryResponse | null;
  investmentAccount?: ProfileInvestmentAccountResponse | null;
}

export interface ProfileUpdateRequest {
  name: string;
  profileImageKey: string | null;
}

export interface ProfileImagePresignResponse {
  presignedPutUrl: string;
  s3Key: string;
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
