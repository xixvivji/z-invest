import base from "@/shared/api/base";

interface FinanceUserKeyResponse {
  userKey: string;
  userId: string;
  status: string;
}

export const provisionFinanceUserKey = async () => {
  const { data } = await base.post<FinanceUserKeyResponse>("/v1/finance/userkey");
  return data;
};
