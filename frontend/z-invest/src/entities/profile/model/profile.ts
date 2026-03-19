export interface ProfileAccountSummaryResponse {
  accountNo: string;
  accountName: string;
  accountType: string;
  balance: number;
}

export interface ProfileResponse {
  appUserId: number;
  email: string;
  name: string;
  provider: string;
  userKey: string | null;
  userId: string;
  financialInstitution: string | null;
  financialLinkedAt: string | null;
  accountCount: number;
  feedCount: number;
  followerCount: number;
  followingCount: number;
  financialLinked: boolean;
  primaryAccount: ProfileAccountSummaryResponse | null;
}
