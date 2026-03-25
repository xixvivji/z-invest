import base from "@/shared/api/base";
import type { ApiResponse } from "@/shared/type/api";

const INVESTMENT_ACCOUNT_ENDPOINT = "/v1/me/invest/account";

export interface InvestmentAccountResponse {
  id: number;
  investmentAccountNo: string;
  investmentAccountName: string;
  cashBalance: number;
  status: string | null;
  linkedCashAccountId: number | null;
  linkedCashAccountNo: string | null;
  linkedCashAccountName: string | null;
}

export interface InvestmentAccountDepositRequest {
  amount: number;
  accountPin: string;
}

export const getInvestmentAccount = async (): Promise<
  ApiResponse<InvestmentAccountResponse>
> => {
  const { data } = await base.get<ApiResponse<InvestmentAccountResponse>>(
    INVESTMENT_ACCOUNT_ENDPOINT,
  );

  return data;
};

export const depositInvestmentCash = async (
  payload: InvestmentAccountDepositRequest,
): Promise<ApiResponse<InvestmentAccountResponse>> => {
  const { data } = await base.post<ApiResponse<InvestmentAccountResponse>>(
    `${INVESTMENT_ACCOUNT_ENDPOINT}/deposit`,
    payload,
  );

  return data;
};

export const withdrawInvestmentCash = async (
  payload: InvestmentAccountDepositRequest,
): Promise<ApiResponse<InvestmentAccountResponse>> => {
  const { data } = await base.post<ApiResponse<InvestmentAccountResponse>>(
    `${INVESTMENT_ACCOUNT_ENDPOINT}/withdraw`,
    payload,
  );

  return data;
};
