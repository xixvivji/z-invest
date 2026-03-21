import base from "@/shared/api/base";
import type { ApiResponse } from "@/shared/type/api";

const TRANSFER_ENDPOINT = "/v1/transfers";

export interface TransferAccountSummaryResponse {
  id: number;
  accountNo: string;
  accountName: string;
  accountType: string;
  currency: string;
  balance: number;
}

export interface TransferRecentRecipientResponse {
  name: string;
  bankName: string;
  accountNo: string;
  lastTransferredAt: string | null;
}

export interface TransferRecentTransactionResponse {
  transactionUniqueNo: string | null;
  accountNo: string | null;
  transactionDate: string | null;
  transactionTime: string | null;
  transactionType: string | null;
  amount: number;
  summary: string | null;
  counterpartyName: string | null;
}

export interface TransferSetupResponse {
  accounts: TransferAccountSummaryResponse[];
  recentRecipients: TransferRecentRecipientResponse[];
  recentTransfers: TransferRecentTransactionResponse[];
}

export interface TransferRecipientVerificationResponse {
  accountNo: string;
  bankName: string;
  accountHolderName: string | null;
  valid: boolean;
}

export interface TransferExecuteRequest {
  withdrawalAccountNo: string;
  depositAccountNo: string;
  transactionBalance: string;
  depositTransactionSummary?: string;
  withdrawalTransactionSummary?: string;
  accountPin: string;
}

export interface TransferExecutionResponse {
  transactionUniqueNo: string | null;
  withdrawalAccountNo: string;
  depositAccountNo: string;
  recipientName: string;
  recipientAccountNo: string;
  amount: number;
  transactionDate: string | null;
  transactionTime: string | null;
  status: string | null;
}

export const getTransferSetup = async (): Promise<
  ApiResponse<TransferSetupResponse>
> => {
  const { data } = await base.get<ApiResponse<TransferSetupResponse>>(
    `${TRANSFER_ENDPOINT}/setup`,
  );

  return data;
};

export const verifyTransferRecipient = async (
  accountNo: string,
): Promise<ApiResponse<TransferRecipientVerificationResponse>> => {
  const { data } = await base.post<
    ApiResponse<TransferRecipientVerificationResponse>
  >(`${TRANSFER_ENDPOINT}/verify-recipient`, {
    accountNo,
  });

  return data;
};

export const executeTransfer = async (
  payload: TransferExecuteRequest,
): Promise<ApiResponse<TransferExecutionResponse>> => {
  const { data } = await base.post<ApiResponse<TransferExecutionResponse>>(
    TRANSFER_ENDPOINT,
    payload,
  );

  return data;
};
