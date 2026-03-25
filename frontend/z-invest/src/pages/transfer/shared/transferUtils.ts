import type { TransferRecentTransactionResponse } from "@/shared/api/transfers";

export type TransferFlowMode = "transfer" | "deposit" | "withdraw";

export interface TransferFlowQuery {
  mode: TransferFlowMode;
  accountNo: string;
  accountName: string;
  recipientAccountNo: string;
  recipientBankName: string;
  recipientName: string;
  amount: number;
  cashBalance: number;
  transactionUniqueNo: string;
  transactionDate: string;
  transactionTime: string;
  status: string;
}

export interface TransferHistoryGroup {
  label: string;
  items: TransferRecentTransactionResponse[];
}

const currencyFormatter = new Intl.NumberFormat("ko-KR", {
  style: "currency",
  currency: "KRW",
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat("ko-KR");

export const parseAmount = (value: string | null) => {
  const amount = Number(value ?? "0");

  if (!Number.isFinite(amount) || amount < 0) {
    return 0;
  }

  return Math.floor(amount);
};

export const formatKRW = (value: number) =>
  currencyFormatter.format(Math.max(0, value));

export const formatNumber = (value: number) =>
  numberFormatter.format(Math.max(0, value));

export const sanitizeAccountNo = (value: string) =>
  value.replace(/\D/g, "").slice(0, 16);

export const formatAccountNo = (value: string) => {
  const digitsOnly = value.replace(/\D/g, "");

  if (!digitsOnly) {
    return value.trim();
  }

  const grouped = digitsOnly.match(/.{1,4}/g);
  return grouped ? grouped.join("-") : digitsOnly;
};

export const buildTransferSearchParams = (
  params: Record<string, string | number | null | undefined>,
) => {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === null || value === undefined || value === "") {
      return;
    }

    searchParams.set(key, String(value));
  });

  return searchParams.toString();
};

const parseTransferMode = (value: string | null): TransferFlowMode => {
  if (value === "deposit" || value === "withdraw") {
    return value;
  }

  return "transfer";
};

export const readTransferFlowQuery = (
  searchParams: URLSearchParams,
): TransferFlowQuery => ({
  mode: parseTransferMode(searchParams.get("mode")),
  accountNo: searchParams.get("accountNo")?.trim() ?? "",
  accountName: searchParams.get("accountName")?.trim() ?? "",
  recipientAccountNo: searchParams.get("recipientAccountNo")?.trim() ?? "",
  recipientBankName: searchParams.get("recipientBankName")?.trim() ?? "",
  recipientName: searchParams.get("recipientName")?.trim() ?? "",
  amount: parseAmount(searchParams.get("amount")),
  cashBalance: parseAmount(searchParams.get("cashBalance")),
  transactionUniqueNo: searchParams.get("transactionUniqueNo")?.trim() ?? "",
  transactionDate: searchParams.get("transactionDate")?.trim() ?? "",
  transactionTime: searchParams.get("transactionTime")?.trim() ?? "",
  status: searchParams.get("status")?.trim() ?? "",
});

const normalizeDateDigits = (value: string | null | undefined) =>
  (value ?? "").replace(/\D/g, "").slice(0, 8);

const getDateLabel = (value: string | null | undefined) => {
  const digits = normalizeDateDigits(value);

  if (digits.length !== 8) {
    return "날짜 미상";
  }

  const year = Number(digits.slice(0, 4));
  const month = Number(digits.slice(4, 6));
  const day = Number(digits.slice(6, 8));
  const target = new Date(year, month - 1, day);
  const today = new Date();
  const currentDay = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
  const diffDays = Math.round(
    (currentDay.getTime() - target.getTime()) / 86_400_000,
  );

  if (diffDays === 0) {
    return "오늘";
  }

  if (diffDays === 1) {
    return "어제";
  }

  if (currentDay.getFullYear() === year) {
    return `${month}.${String(day).padStart(2, "0")}`;
  }

  return `${year}.${String(month).padStart(2, "0")}.${String(day).padStart(2, "0")}`;
};

export const formatTransactionTime = (value: string | null | undefined) => {
  const digits = (value ?? "").replace(/\D/g, "");

  if (digits.length >= 6) {
    const timeDigits = digits.slice(-6);
    return `${timeDigits.slice(0, 2)}:${timeDigits.slice(2, 4)}`;
  }

  if (digits.length === 4) {
    return `${digits.slice(0, 2)}:${digits.slice(2, 4)}`;
  }

  return "--:--";
};

export const groupTransfersByDate = (
  items: TransferRecentTransactionResponse[],
): TransferHistoryGroup[] => {
  const sortedItems = [...items].sort((left, right) => {
    const leftKey = `${normalizeDateDigits(left.transactionDate)}${(left.transactionTime ?? "").replace(/\D/g, "")}`;
    const rightKey = `${normalizeDateDigits(right.transactionDate)}${(right.transactionTime ?? "").replace(/\D/g, "")}`;

    return rightKey.localeCompare(leftKey);
  });

  const groups = new Map<string, TransferHistoryGroup>();

  sortedItems.forEach((item) => {
    const label = getDateLabel(item.transactionDate);
    const existing = groups.get(label);

    if (existing) {
      existing.items.push(item);
      return;
    }

    groups.set(label, {
      label,
      items: [item],
    });
  });

  return Array.from(groups.values());
};

export const getTransferAccent = (
  transactionType: string | null | undefined,
): "in" | "out" => {
  const normalized = transactionType?.trim().toUpperCase() ?? "";

  if (
    [
      "DEPOSIT",
      "CREDIT",
      "IN",
      "입금",
      "RECEIVE",
      "M",
      "1",
    ].some((keyword) => normalized.includes(keyword))
  ) {
    return "in";
  }

  if (
    [
      "WITHDRAW",
      "DEBIT",
      "OUT",
      "출금",
      "TRANSFER",
      "D",
      "2",
    ].some((keyword) => normalized.includes(keyword))
  ) {
    return "out";
  }

  return "out";
};

export const formatSignedAmount = (
  amount: number,
  accent: "in" | "out",
) => {
  const sign = accent === "in" ? "+" : "-";
  return `${sign}${formatNumber(amount)}원`;
};

export const getTransferDisplayName = (
  item: TransferRecentTransactionResponse,
) => {
  const counterpartyName = item.counterpartyName?.trim();

  if (counterpartyName) {
    return counterpartyName;
  }

  const summary = item.summary?.trim();

  if (summary) {
    return summary;
  }

  const accountNo = item.accountNo?.trim();

  if (accountNo) {
    return formatAccountNo(accountNo);
  }

  return "이체 내역";
};
