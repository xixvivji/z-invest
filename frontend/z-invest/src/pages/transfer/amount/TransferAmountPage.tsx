import { isAxiosError } from "axios";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useTransferSetup } from "@/pages/transfer/shared/useTransferSetup";
import {
  buildTransferSearchParams,
  formatAccountNo,
  formatKRW,
  formatNumber,
  readTransferFlowQuery,
} from "@/pages/transfer/shared/transferUtils";
import {
  getInvestmentAccount,
  type InvestmentAccountResponse,
} from "@/shared/api/invest-account";
import type { ApiResponse } from "@/shared/type/api";

type InvestmentTransferSetupState = {
  data: InvestmentAccountResponse | null;
  loading: boolean;
  error: string | null;
  initialized: boolean;
};

const initialInvestmentTransferSetupState: InvestmentTransferSetupState = {
  data: null,
  loading: false,
  error: null,
  initialized: false,
};

const getInvestmentTransferErrorMessage = (error: unknown) => {
  if (isAxiosError<ApiResponse<unknown>>(error)) {
    return (
      error.response?.data?.message ?? "투자계좌 정보를 불러오지 못했습니다."
    );
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "투자계좌 정보를 불러오지 못했습니다.";
};

const parseSafe = (value: string) => {
  const num = Number(value);

  if (Number.isNaN(num) || num < 0) {
    return 0;
  }

  return Math.floor(num);
};

const TransferAmountPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const {
    transferSetup,
    transferSetupLoading,
    transferSetupError,
    reloadTransferSetup,
  } = useTransferSetup();
  const query = readTransferFlowQuery(searchParams);
  const isDepositMode = query.mode === "deposit";
  const isWithdrawMode = query.mode === "withdraw";
  const isInvestmentTransferMode = isDepositMode || isWithdrawMode;
  const [amount, setAmount] = useState(query.amount);
  const [investmentTransferSetupState, setInvestmentTransferSetupState] =
    useState(initialInvestmentTransferSetupState);

  const loadInvestmentTransferSetup = useCallback(async () => {
    if (!isInvestmentTransferMode) {
      return;
    }

    setInvestmentTransferSetupState((current) => ({
      ...current,
      loading: true,
      error: null,
    }));

    try {
      const response = await getInvestmentAccount();

      setInvestmentTransferSetupState({
        data: response.data,
        loading: false,
        error: null,
        initialized: true,
      });
    } catch (error) {
      setInvestmentTransferSetupState({
        data: null,
        loading: false,
        error: getInvestmentTransferErrorMessage(error),
        initialized: true,
      });
    }
  }, [isInvestmentTransferMode]);

  useEffect(() => {
    if (!isInvestmentTransferMode) {
      return;
    }

    void loadInvestmentTransferSetup();
  }, [isInvestmentTransferMode, loadInvestmentTransferSetup]);

  const linkedAccount = useMemo(() => {
    if (!isInvestmentTransferMode) {
      return null;
    }

    const accounts = transferSetup?.accounts ?? [];
    const linkedCashAccountNo =
      investmentTransferSetupState.data?.linkedCashAccountNo?.trim() ?? "";

    if (!linkedCashAccountNo) {
      return null;
    }

    return (
      accounts.find((item) => item.accountNo === linkedCashAccountNo) ?? null
    );
  }, [
    investmentTransferSetupState.data?.linkedCashAccountNo,
    isInvestmentTransferMode,
    transferSetup?.accounts,
  ]);

  const account = useMemo(() => {
    if (isDepositMode) {
      const linkedCashAccountNo =
        investmentTransferSetupState.data?.linkedCashAccountNo?.trim() ?? "";

      if (!linkedCashAccountNo) {
        return null;
      }

      return {
        accountNo: linkedCashAccountNo,
        accountName:
          investmentTransferSetupState.data?.linkedCashAccountName?.trim() ||
          linkedAccount?.accountName ||
          "입출금 계좌",
        balance: linkedAccount?.balance ?? 0,
      };
    }

    if (isWithdrawMode) {
      const investmentAccountNo =
        investmentTransferSetupState.data?.investmentAccountNo?.trim() ?? "";

      if (!investmentAccountNo) {
        return null;
      }

      return {
        accountNo: investmentAccountNo,
        accountName:
          investmentTransferSetupState.data?.investmentAccountName?.trim() ||
          "투자 계좌",
        balance: investmentTransferSetupState.data?.cashBalance ?? 0,
      };
    }

    const accounts = transferSetup?.accounts ?? [];

    if (accounts.length === 0) {
      return null;
    }

    return accounts.find((item) => item.accountNo === query.accountNo) ?? null;
  }, [
    investmentTransferSetupState.data?.cashBalance,
    investmentTransferSetupState.data?.investmentAccountName,
    investmentTransferSetupState.data?.investmentAccountNo,
    investmentTransferSetupState.data?.linkedCashAccountName,
    investmentTransferSetupState.data?.linkedCashAccountNo,
    isDepositMode,
    isWithdrawMode,
    linkedAccount,
    query.accountNo,
    transferSetup?.accounts,
  ]);

  const recipient = useMemo(() => {
    if (isDepositMode) {
      return {
        accountNo:
          investmentTransferSetupState.data?.investmentAccountNo?.trim() ?? "",
        bankName: "투자 계좌",
        name:
          investmentTransferSetupState.data?.investmentAccountName?.trim() ||
          "투자 계좌",
        cashBalance: investmentTransferSetupState.data?.cashBalance ?? 0,
      };
    }

    if (isWithdrawMode) {
      return {
        accountNo:
          investmentTransferSetupState.data?.linkedCashAccountNo?.trim() ?? "",
        bankName: "입출금 계좌",
        name:
          investmentTransferSetupState.data?.linkedCashAccountName?.trim() ||
          linkedAccount?.accountName ||
          "입출금 계좌",
        cashBalance: investmentTransferSetupState.data?.cashBalance ?? 0,
      };
    }

    return {
      accountNo: query.recipientAccountNo,
      bankName: query.recipientBankName,
      name: query.recipientName,
      cashBalance: 0,
    };
  }, [
    investmentTransferSetupState.data?.cashBalance,
    investmentTransferSetupState.data?.investmentAccountName,
    investmentTransferSetupState.data?.investmentAccountNo,
    investmentTransferSetupState.data?.linkedCashAccountName,
    investmentTransferSetupState.data?.linkedCashAccountNo,
    isDepositMode,
    isWithdrawMode,
    linkedAccount,
    query.recipientAccountNo,
    query.recipientBankName,
    query.recipientName,
  ]);

  const hasRecipient = isInvestmentTransferMode
    ? Boolean(recipient.accountNo) && Boolean(recipient.name)
    : Boolean(query.recipientAccountNo) &&
      Boolean(query.recipientBankName) &&
      Boolean(query.recipientName);

  const isPageLoading =
    transferSetupLoading ||
    (isInvestmentTransferMode &&
      (!investmentTransferSetupState.initialized ||
        investmentTransferSetupState.loading));
  const pageError =
    transferSetupError ||
    (isInvestmentTransferMode ? investmentTransferSetupState.error : null);
  const isLinkedAccountUnavailable =
    isInvestmentTransferMode &&
    investmentTransferSetupState.initialized &&
    !transferSetupLoading &&
    !transferSetupError &&
    Boolean(investmentTransferSetupState.data?.linkedCashAccountNo) &&
    !linkedAccount;
  const canSubmit =
    Boolean(account) &&
    hasRecipient &&
    amount > 0 &&
    amount <= (account?.balance ?? 0);
  const formattedInput = useMemo(
    () => (amount > 0 ? formatNumber(amount) : ""),
    [amount],
  );

  const amountLabel = useMemo(() => {
    if (isDepositMode) {
      return "충전할 금액";
    }

    if (isWithdrawMode) {
      return "출금할 금액";
    }

    return "보낼 금액";
  }, [isDepositMode, isWithdrawMode]);

  const sourceLabel = useMemo(() => {
    if (isDepositMode) {
      return "출금할 입출금 계좌";
    }

    if (isWithdrawMode) {
      return "출금할 투자 계좌";
    }

    return "출금 계좌";
  }, [isDepositMode, isWithdrawMode]);

  const handleRetry = () => {
    void reloadTransferSetup();

    if (isInvestmentTransferMode) {
      void loadInvestmentTransferSetup();
    }
  };

  const appendDigit = (token: string) => {
    setAmount((prev) => {
      const maxAmount = account?.balance ?? 0;
      const next = parseSafe(`${prev}${token}`);

      return Math.min(next, maxAmount);
    });
  };

  const handleQuickAdd = (step: number) => {
    setAmount((prev) => {
      const maxAmount = account?.balance ?? 0;
      return Math.min(maxAmount, prev + step);
    });
  };

  const handleBackspace = () => {
    setAmount((prev) => Math.floor(prev / 10));
  };

  const handleNext = () => {
    if (!account || !hasRecipient || !canSubmit) {
      return;
    }

    navigate(
      `/transfer/confirm?${buildTransferSearchParams({
        mode: isDepositMode
          ? "deposit"
          : isWithdrawMode
            ? "withdraw"
            : "transfer",
        accountNo: account.accountNo,
        accountName: account.accountName,
        recipientAccountNo: recipient.accountNo,
        recipientBankName: recipient.bankName,
        recipientName: recipient.name,
        amount,
        cashBalance: isInvestmentTransferMode
          ? recipient.cashBalance
          : undefined,
      })}`,
    );
  };

  if (isPageLoading) {
    return (
      <section className="flex h-[calc(100vh-56px)] flex-col bg-white px-5 pb-4 pt-6">
        <div className="h-28 animate-pulse rounded-[24px] bg-[#F4F6FA]" />
        <div className="mt-8 h-24 animate-pulse rounded-[24px] bg-[#F4F6FA]" />
        <div className="mt-auto h-14 animate-pulse rounded-[24px] bg-[#F4F6FA]" />
      </section>
    );
  }

  if (pageError) {
    return (
      <section className="flex min-h-[calc(100vh-56px)] flex-col bg-white px-5 py-8">
        <div className="rounded-[24px] border border-[#F2D7D7] bg-[#FFF7F7] px-5 py-5">
          <p className="text-[16px] font-semibold text-[#B34A4A]">
            정보를 불러오지 못했습니다.
          </p>
          <p className="mt-2 text-[13px] leading-6 text-[#8C6060]">
            {pageError}
          </p>
          <button
            type="button"
            onClick={handleRetry}
            className="mt-4 rounded-full bg-white px-4 py-2 text-[12px] font-bold text-[#B34A4A]"
          >
            다시 시도
          </button>
        </div>
      </section>
    );
  }

  if (isLinkedAccountUnavailable) {
    return (
      <section className="flex min-h-[calc(100vh-56px)] flex-col bg-white px-5 py-8">
        <div className="rounded-[24px] border border-[#E5EAF2] bg-[#FAFBFD] px-5 py-5">
          <p className="text-[16px] font-semibold text-[#252B3B]">
            연결된 입출금 계좌를 찾지 못했습니다.
          </p>
          <p className="mt-2 text-[13px] leading-6 text-[#6F7890]">
            계좌 목록을 다시 불러온 뒤 다시 시도해 주세요.
          </p>
          <Link
            to="/transfer/select"
            className="mt-4 inline-flex rounded-full bg-secondary px-4 py-2 text-[13px] font-bold text-white"
          >
            이체 화면으로 돌아가기
          </Link>
        </div>
      </section>
    );
  }

  if (!account || !hasRecipient) {
    return (
      <section className="flex min-h-[calc(100vh-56px)] flex-col bg-white px-5 py-8">
        <div className="rounded-[24px] border border-[#E5EAF2] bg-[#FAFBFD] px-5 py-5">
          <p className="text-[16px] font-semibold text-[#252B3B]">
            필요한 계좌 정보를 찾지 못했습니다.
          </p>
          <p className="mt-2 text-[13px] leading-6 text-[#6F7890]">
            계좌를 다시 선택한 뒤 다시 시도해 주세요.
          </p>
          <Link
            to="/transfer/select"
            className="mt-4 inline-flex rounded-full bg-secondary px-4 py-2 text-[13px] font-bold text-white"
          >
            이체 화면으로 돌아가기
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="flex min-h-[calc(100vh-56px)] flex-col overflow-x-hidden overflow-y-auto bg-white">
      <div className="px-10 pt-3 max-[380px]:px-6 max-[380px]:pt-2">
        <div
          className={`rounded-[24px] border px-5 py-8 text-center max-[380px]:px-4 max-[380px]:py-5 ${
            isDepositMode
              ? "border-[#DDE7FF] bg-[#F5F8FF]"
              : isWithdrawMode
                ? "border-[#D7F0E5] bg-[#F5FCF8]"
                : "border-[#E5E8F0] bg-secondary/10"
          }`}
        >
          <p className="text-[22px] font-bold tracking-[-0.04em] text-[#232638] max-[380px]:text-[20px]">
            {recipient.name}
          </p>
          <p className="mt-3 text-[13px] font-semibold text-[#97A0B5] max-[380px]:mt-2.5 max-[380px]:text-[12px]">
            {recipient.bankName} {formatAccountNo(recipient.accountNo)}
          </p>
          {isDepositMode ? (
            <p className="mt-3 text-[13px] leading-6 text-[#6A7590] max-[380px]:mt-2.5 max-[380px]:text-[12px] max-[380px]:leading-5">
              선택한 입출금 계좌에서 투자계좌로 예수금을 충전합니다.
            </p>
          ) : null}
          {isWithdrawMode ? (
            <p className="mt-3 text-[13px] leading-6 text-[#6A7590] max-[380px]:mt-2.5 max-[380px]:text-[12px] max-[380px]:leading-5">
              투자계좌 예수금을 연결된 입출금 계좌로 출금합니다.
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-grow flex-col justify-center px-5 max-[380px]:px-4">
        <div className="text-center">
          <div className="flex min-h-[80px] items-center justify-center max-[380px]:min-h-[60px]">
            <p
              className={`text-[32px] font-extrabold tracking-[-0.04em] max-[380px]:text-[26px] ${
                amount > 0 ? "text-[#232638]" : "text-[#C4CBD9]"
              }`}
            >
              {amount > 0 ? `${formattedInput}원` : amountLabel}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-auto bg-white px-5 pb-4 max-[380px]:px-4 max-[380px]:pb-3">
        <div className="mb-3 rounded-[22px] border border-[#E8EBF1] bg-white px-4 py-4 shadow-[0_4px_12px_rgba(32,36,53,0.03)] max-[380px]:mb-2 max-[380px]:px-3.5 max-[380px]:py-3">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[13px] font-semibold text-[#7C86A0]">
                {sourceLabel}
              </p>
              <p className="mt-2 text-[15px] font-medium text-[#2C3040] max-[380px]:mt-1.5 max-[380px]:text-[14px]">
                {account.accountName}
              </p>
              <p className="mt-1 text-[12px] text-[#8D94A7] max-[380px]:text-[11px]">
                {formatAccountNo(account.accountNo)}
              </p>
            </div>
            <p className="text-[15px] font-medium tracking-[-0.03em] text-[#232638] max-[380px]:text-[14px]">
              {formatKRW(account.balance)}
            </p>
          </div>
        </div>

        <div className="mb-3 grid grid-cols-4 gap-3 max-[380px]:mb-2 max-[380px]:gap-2">
          <button
            type="button"
            onClick={() => handleQuickAdd(10_000)}
            className="h-8 rounded-full bg-[#F0F2F7] text-[13px] font-bold text-[#666D80] max-[380px]:h-7 max-[380px]:text-[12px]"
          >
            +1만
          </button>
          <button
            type="button"
            onClick={() => handleQuickAdd(50_000)}
            className="h-8 rounded-full bg-[#F0F2F7] text-[13px] font-bold text-[#666D80] max-[380px]:h-7 max-[380px]:text-[12px]"
          >
            +5만
          </button>
          <button
            type="button"
            onClick={() => handleQuickAdd(100_000)}
            className="h-8 rounded-full bg-[#F0F2F7] text-[13px] font-bold text-[#666D80] max-[380px]:h-7 max-[380px]:text-[12px]"
          >
            +10만
          </button>
          <button
            type="button"
            onClick={() => setAmount(account.balance)}
            className="h-8 rounded-full bg-secondary/30 text-[13px] font-bold text-secondary max-[380px]:h-7 max-[380px]:text-[12px]"
          >
            전액
          </button>
        </div>

        <div className="grid w-full grid-cols-3 border-t border-[#ECEEF3] pt-2 max-[380px]:pt-1">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9", "00", "0"].map(
            (key) => (
              <button
                key={key}
                type="button"
                onClick={() => appendDigit(key)}
                className="py-3 text-[22px] font-medium text-[#232638] max-[380px]:py-2.5 max-[380px]:text-[20px]"
              >
                {key}
              </button>
            ),
          )}
          <button
            type="button"
            onClick={handleBackspace}
            className="flex items-center justify-center py-3 text-[#8F97AA] max-[380px]:py-2.5"
            aria-label="삭제"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5 max-[380px]:h-4 max-[380px]:w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 4H8l-5 8 5 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Z" />
              <path d="m10 9 5 6" />
              <path d="m15 9-5 6" />
            </svg>
          </button>
        </div>

        <div className="pt-3 max-[380px]:pt-2">
          <button
            type="button"
            onClick={handleNext}
            disabled={!canSubmit}
            className="h-14 w-full rounded-[24px] bg-secondary text-[17px] font-bold text-white transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 max-[380px]:h-12 max-[380px]:text-[16px]"
          >
            다음
          </button>
        </div>
      </div>
    </section>
  );
};

export default TransferAmountPage;
