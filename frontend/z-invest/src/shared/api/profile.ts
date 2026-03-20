import base from "@/shared/api/base";
import type { ApiResponse } from "@/shared/type/api";

const MY_PROFILE_ENDPOINT = "/v1/profiles/me";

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

export const getMyProfile = async (): Promise<ApiResponse<ProfileResponse>> => {
  const { data } = await base.get<ApiResponse<ProfileResponse>>(
    MY_PROFILE_ENDPOINT,
  );
  return data;
};
