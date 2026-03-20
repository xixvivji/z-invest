import axios from "axios";
import base from "@/shared/api/base";
import { provisionFinanceUserKey } from "@/shared/api/finance";
import { getMyProfile } from "@/shared/api/profile";

const ACCOUNT_OPEN_ENDPOINT = "/demand-deposit/account";
export const PERSONAL_ACCOUNT_TYPE_UNIQUE_NO = "999-1-b1a1b45a31ca4c";

export interface DemandDepositResponseHeader {
  responseCode?: string;
  responseMessage?: string;
  [key: string]: unknown;
}

export interface DemandDepositAccountRecord {
  accountNo?: string;
  accountName?: string;
  accountTypeUniqueNo?: string;
  bankCode?: string;
  currency?: string;
  [key: string]: unknown;
}

export interface CreateAccountOpenParams {
  accountName: string;
  accountPin: string;
  accountTypeUniqueNo?: string;
}

export interface DemandDepositAccountSummary {
  id: number;
  accountNo: string;
  accountName: string;
  accountType: string;
  currency: string | null;
  balance: number;
}

export interface CreateAccountOpenResponse {
  Header?: DemandDepositResponseHeader;
  REC?: DemandDepositAccountRecord | null;
  responseCode?: string;
  responseMessage?: string;
  [key: string]: unknown;
}

export const getAccountOpenResponseCode = (
  response: CreateAccountOpenResponse,
) => {
  const headerCode = response.Header?.responseCode;
  if (typeof headerCode === "string" && headerCode.length > 0) {
    return headerCode;
  }

  const responseCode = response.responseCode;
  return typeof responseCode === "string" && responseCode.length > 0
    ? responseCode
    : null;
};

export const getAccountOpenResponseMessage = (
  response: CreateAccountOpenResponse,
) => {
  const headerMessage = response.Header?.responseMessage;
  if (typeof headerMessage === "string" && headerMessage.length > 0) {
    return headerMessage;
  }

  const responseMessage = response.responseMessage;
  return typeof responseMessage === "string" && responseMessage.length > 0
    ? responseMessage
    : null;
};

export const isAccountOpenSuccess = (response: CreateAccountOpenResponse) =>
  getAccountOpenResponseCode(response) === "H0000";

export const fetchDemandDepositAccountSummaries = async (userKey: string) => {
  const normalizedUserKey = userKey.trim();
  if (!normalizedUserKey) {
    throw new Error("User key is required.");
  }

  const { data } = await base.get<DemandDepositAccountSummary[]>(
    "/demand-deposit/ui/accounts",
    {
      params: {
        userKey: normalizedUserKey,
      },
    },
  );

  return data;
};

export const getOrProvisionAccountOpenUserKey = async () => {
  const profileResponse = await getMyProfile();
  const currentUserKey = profileResponse.data.userKey?.trim();

  if (currentUserKey) {
    return currentUserKey;
  }

  const provisioned = await provisionFinanceUserKey();
  const provisionedUserKey = provisioned.userKey?.trim();

  if (!provisionedUserKey) {
    throw new Error("Finance userKey not available.");
  }

  return provisionedUserKey;
};

const getAccountOpenErrorMessage = (error: unknown) => {
  if (!axios.isAxiosError(error)) {
    return null;
  }

  const responseData = error.response?.data;
  if (!responseData || typeof responseData !== "object") {
    return error.message || null;
  }

  const candidateKeys = ["message", "responseMessage", "error"] as const;

  for (const key of candidateKeys) {
    const value = responseData[key];
    if (typeof value === "string" && value.trim().length > 0) {
      return value;
    }
  }

  return error.message || null;
};

export const createAccountOpen = async ({
  accountName,
  accountPin,
  accountTypeUniqueNo = PERSONAL_ACCOUNT_TYPE_UNIQUE_NO,
}: CreateAccountOpenParams): Promise<CreateAccountOpenResponse> => {
  const normalizedAccountName = accountName.trim();
  if (!normalizedAccountName) {
    throw new Error("Account name is required.");
  }

  if (!/^\d{4}$/.test(accountPin)) {
    throw new Error("Account pin must be exactly 4 digits.");
  }

  try {
    const userKey = await getOrProvisionAccountOpenUserKey();
    const { data } = await base.post<CreateAccountOpenResponse>(
      ACCOUNT_OPEN_ENDPOINT,
      {
        userKey,
        accountTypeUniqueNo,
        accountName: normalizedAccountName,
        accountPin,
      },
    );

    return data;
  } catch (error) {
    const message = getAccountOpenErrorMessage(error);
    if (message) {
      throw new Error(message);
    }

    throw error;
  }
};
