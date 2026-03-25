import { isAxiosError } from "axios";
import { useEffect, useEffectEvent, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  buildTransferSearchParams,
  formatAccountNo,
  formatNumber,
  readTransferFlowQuery,
} from "@/pages/transfer/shared/transferUtils";
import {
  depositInvestmentCash,
  withdrawInvestmentCash,
} from "@/shared/api/invest-account";
import { executeTransfer } from "@/shared/api/transfers";
import type { ApiResponse } from "@/shared/type/api";
import { Button } from "@/shared/ui/button/Button";

const PIN_LENGTH = 4;
const keypadDigits = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

const getErrorMessage = (
  error: unknown,
  mode: "deposit" | "withdraw" | "transfer",
) => {
  if (isAxiosError<ApiResponse<unknown>>(error)) {
    return (
      error.response?.data?.message ??
      (mode === "deposit"
        ? "예수금 충전에 실패했습니다."
        : mode === "withdraw"
          ? "예수금 출금에 실패했습니다."
          : "이체에 실패했습니다.")
    );
  }

  if (error instanceof Error) {
    return error.message;
  }

  if (mode === "deposit") {
    return "예수금 충전에 실패했습니다.";
  }

  if (mode === "withdraw") {
    return "예수금 출금에 실패했습니다.";
  }

  return "이체에 실패했습니다.";
};

const TransferConfirmPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isPinSheetOpen, setIsPinSheetOpen] = useState(false);
  const [pin, setPin] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isLimitModalOpen, setIsLimitModalOpen] = useState(false);

  const query = readTransferFlowQuery(searchParams);
  const isDepositMode = query.mode === "deposit";
  const isWithdrawMode = query.mode === "withdraw";
  const isInvestmentTransferMode = isDepositMode || isWithdrawMode;

  const hasRequiredData = isInvestmentTransferMode
    ? Boolean(query.accountNo) &&
      Boolean(query.recipientAccountNo) &&
      Boolean(query.recipientName) &&
      query.amount > 0
    : Boolean(query.accountNo) &&
      Boolean(query.recipientAccountNo) &&
      Boolean(query.recipientName) &&
      Boolean(query.recipientBankName) &&
      query.amount > 0;

  const pinDots = Array.from(
    { length: PIN_LENGTH },
    (_, idx) => idx < pin.length,
  );

  const recipientBankName = query.recipientBankName || "입출금 계좌";
  const heading = isDepositMode
    ? "예수금 충전 확인"
    : isWithdrawMode
      ? "예수금 출금 확인"
      : "이체 확인";
  const recipientLabel = isDepositMode
    ? "충전 대상"
    : isWithdrawMode
      ? "입금 계좌"
      : "받는 계좌";
  const amountLabel = isDepositMode
    ? "충전 금액"
    : isWithdrawMode
      ? "출금 금액"
      : "이체 금액";
  const sourceLabel = isDepositMode
    ? "출금 계좌"
    : isWithdrawMode
      ? "출금 투자계좌"
      : "출금 계좌";
  const submitDescription = isDepositMode
    ? "계좌 비밀번호 4자리를 입력하면 예수금이 충전됩니다."
    : isWithdrawMode
      ? "계좌 비밀번호 4자리를 입력하면 입출금계좌로 출금됩니다."
      : "계좌 비밀번호 4자리를 입력하면 이체가 진행됩니다.";
  const submitButtonLabel = isDepositMode
    ? "충전하기"
    : isWithdrawMode
      ? "출금하기"
      : "이체하기";
  const submittingMessage = isDepositMode
    ? "예수금 충전을 진행하고 있습니다."
    : isWithdrawMode
      ? "예수금 출금을 진행하고 있습니다."
      : "이체를 진행하고 있습니다.";

  useEffect(() => {
    if (!isPinSheetOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isPinSheetOpen]);

  const submitTransfer = useEffectEvent(async (accountPin: string) => {
    if (!hasRequiredData || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      if (isDepositMode) {
        const response = await depositInvestmentCash({
          amount: query.amount,
          accountPin,
        });
        const result = response.data;

        navigate(
          `/transfer/complete?${buildTransferSearchParams({
            mode: "deposit",
            accountNo: result.linkedCashAccountNo ?? query.accountNo,
            accountName: result.linkedCashAccountName ?? query.accountName,
            recipientAccountNo:
              result.investmentAccountNo ?? query.recipientAccountNo,
            recipientBankName: query.recipientBankName || "투자 계좌",
            recipientName:
              result.investmentAccountName || query.recipientName,
            amount: query.amount,
            cashBalance: result.cashBalance,
            status: result.status,
          })}`,
        );
        return;
      }

      if (isWithdrawMode) {
        const response = await withdrawInvestmentCash({
          amount: query.amount,
          accountPin,
        });
        const result = response.data;

        navigate(
          `/transfer/complete?${buildTransferSearchParams({
            mode: "withdraw",
            accountNo: result.investmentAccountNo ?? query.accountNo,
            accountName: result.investmentAccountName ?? query.accountName,
            recipientAccountNo:
              result.linkedCashAccountNo ?? query.recipientAccountNo,
            recipientBankName: query.recipientBankName || "입출금 계좌",
            recipientName:
              result.linkedCashAccountName || query.recipientName,
            amount: query.amount,
            cashBalance: result.cashBalance,
            status: result.status,
          })}`,
        );
        return;
      }

      const response = await executeTransfer({
        withdrawalAccountNo: query.accountNo,
        depositAccountNo: query.recipientAccountNo,
        transactionBalance: String(query.amount),
        depositTransactionSummary: query.recipientName,
        withdrawalTransactionSummary: query.recipientName,
        accountPin,
      });
      const result = response.data;

      navigate(
        `/transfer/complete?${buildTransferSearchParams({
          mode: "transfer",
          accountNo: result.withdrawalAccountNo,
          accountName: query.accountName,
          recipientAccountNo: result.recipientAccountNo,
          recipientBankName: query.recipientBankName,
          recipientName: result.recipientName || query.recipientName,
          amount: result.amount,
          transactionUniqueNo: result.transactionUniqueNo,
          transactionDate: result.transactionDate,
          transactionTime: result.transactionTime,
          status: result.status,
        })}`,
      );
    } catch (error) {
      const mode = isDepositMode
        ? "deposit"
        : isWithdrawMode
          ? "withdraw"
          : "transfer";
      const errorMsg = getErrorMessage(error, mode);
      setSubmitError(errorMsg);
      setPin("");
      setIsSubmitting(false);

      if (errorMsg.includes("한도") || errorMsg.includes("초과")) {
        setIsLimitModalOpen(true);
      }
    }
  });

  useEffect(() => {
    if (!isPinSheetOpen || pin.length < PIN_LENGTH || isSubmitting) {
      return;
    }

    void submitTransfer(pin);
  }, [isPinSheetOpen, isSubmitting, pin, submitTransfer]);

  const openPinSheet = () => {
    if (!hasRequiredData) {
      return;
    }

    setPin("");
    setSubmitError(null);
    setIsPinSheetOpen(true);
  };

  const closePinSheet = () => {
    if (isSubmitting) {
      return;
    }

    setPin("");
    setSubmitError(null);
    setIsPinSheetOpen(false);
  };

  const appendPinDigit = (digit: string) => {
    if (isSubmitting) {
      return;
    }

    setPin((prev) => {
      if (prev.length >= PIN_LENGTH) {
        return prev;
      }

      return `${prev}${digit}`;
    });
  };

  const handleBackspace = () => {
    if (isSubmitting) {
      return;
    }

    setPin((prev) => prev.slice(0, -1));
  };

  if (!hasRequiredData) {
    return (
      <section className="flex min-h-screen flex-col bg-white px-6 py-10">
        <div className="rounded-[24px] border border-[#E5EAF2] bg-[#FAFBFD] px-5 py-5">
          <p className="text-[16px] font-semibold text-[#252B3B]">
            필요한 이체 정보를 찾지 못했습니다.
          </p>
          <p className="mt-2 text-[13px] leading-6 text-[#6F7890]">
            계좌와 금액을 다시 선택한 뒤 다시 시도해 주세요.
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
    <section className="relative min-h-screen bg-white">
      <main
        className={`mx-auto flex min-h-screen w-full max-w-[480px] flex-col px-6 pb-12 transition-opacity duration-200 ${
          isPinSheetOpen ? "pointer-events-none opacity-40" : "opacity-100"
        }`}
      >
        <section className="mb-10 mt-12 flex flex-col items-center">
          <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-secondary/20">
            <svg
              aria-hidden="true"
              viewBox="0 0 32 22"
              className="h-8 w-8 text-secondary"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M8 21C5.68889 20.4 3.77778 19.1556 2.26667 17.2667C0.755556 15.3778 0 13.1778 0 10.6667C0 8.15556 0.755556 5.95556 2.26667 4.06667C3.77778 2.17778 5.68889 0.933333 8 0.333333V3.13333C6.42222 3.66667 5.13889 4.62222 4.15 6C3.16111 7.37778 2.66667 8.93333 2.66667 10.6667C2.66667 12.4 3.16111 13.9556 4.15 15.3333C5.13889 16.7111 6.42222 17.6667 8 18.2V21ZM18.6667 21.3333C15.7111 21.3333 13.1944 20.2944 11.1167 18.2167C9.03889 16.1389 8 13.6222 8 10.6667C8 7.71111 9.03889 5.19444 11.1167 3.11667C13.1944 1.03889 15.7111 0 18.6667 0C20.1333 0 21.5111 0.277778 22.8 0.833333C24.0889 1.38889 25.2222 2.15556 26.2 3.13333L24.3333 5C23.6 4.26667 22.75 3.69444 21.7833 3.28333C20.8167 2.87222 19.7778 2.66667 18.6667 2.66667C16.4444 2.66667 14.5556 3.44444 13 5C11.4444 6.55556 10.6667 8.44444 10.6667 10.6667C10.6667 12.8889 11.4444 14.7778 13 16.3333C14.5556 17.8889 16.4444 18.6667 18.6667 18.6667C19.7778 18.6667 20.8167 18.4611 21.7833 18.05C22.75 17.6389 23.6 17.0667 24.3333 16.3333L26.2 18.2C25.2222 19.1778 24.0889 19.9444 22.8 20.5C21.5111 21.0556 20.1333 21.3333 18.6667 21.3333ZM26.6667 16L24.8 14.1333L26.9333 12H17.3333V9.33333H26.9333L24.8 7.2L26.6667 5.33333L32 10.6667L26.6667 16Z"
                fill="currentColor"
              />
            </svg>
          </div>

          <h1 className="text-[26px] font-bold tracking-[-0.03em] text-[#191F28]">
            {heading}
          </h1>
        </section>

        <section className="mb-auto rounded-[24px] border border-gray-50 bg-[#F8F9FB] px-6 py-2 shadow-sm">
          <div className="flex items-center justify-between gap-4 border-b border-gray-100 py-4">
            <span className="text-base font-medium text-[#8B95A1]">
              {recipientLabel}
            </span>
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E8F3FF] text-[10px] font-bold text-[#3182F6]">
                {recipientBankName.slice(0, 1)}
              </div>
              <div className="text-right">
                <span className="block text-lg font-bold text-[#333D4B]">
                  {query.recipientName}
                </span>
                <span className="text-[12px] text-[#8B95A1]">
                  {recipientBankName} {formatAccountNo(query.recipientAccountNo)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 border-b border-gray-100 py-4">
            <span className="text-base font-medium text-[#8B95A1]">
              {amountLabel}
            </span>
            <span className="text-xl font-bold text-[#191F28]">
              {formatNumber(query.amount)}원
            </span>
          </div>

          <div className="flex items-center justify-between gap-4 py-4">
            <span className="text-base font-medium text-[#8B95A1]">
              {sourceLabel}
            </span>
            <div className="text-right">
              <span className="block text-base font-medium text-[#4E5968]">
                {query.accountName || "계좌"}
              </span>
              <span className="text-[12px] text-[#8B95A1]">
                {formatAccountNo(query.accountNo)}
              </span>
            </div>
          </div>
        </section>

        <section className="mt-10">
          <div className="mb-6 flex items-center justify-center gap-2">
            <svg
              className="h-4 w-4 text-[#8B95A1]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M12 15v2m-6 4h12a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2Zm10-10V7a4 4 0 0 0-8 0v4h8Z"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <p className="text-[14px] font-normal text-[#8B95A1]">
              {submitDescription}
            </p>
          </div>

          <Button
            type="button"
            onClick={openPinSheet}
            disabled={isSubmitting}
            variant="secondary"
            className="h-[60px] rounded-[100px] text-[18px] shadow-[0_14px_28px_rgba(45,201,142,0.3)]"
          >
            {submitButtonLabel}
          </Button>
        </section>
      </main>

      {isLimitModalOpen ? (
        <div className="fixed inset-0 z-[200] flex items-center justify-center px-6">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setIsLimitModalOpen(false)}
          />
          <div className="relative w-full max-w-[360px] rounded-[24px] bg-white px-6 pb-6 pt-8 shadow-xl">
            <h2 className="text-center text-[18px] font-bold text-[#191F28]">
              한도를 초과했습니다
            </h2>
            <p className="mt-3 text-center text-[14px] leading-6 text-[#6B7684]">
              {submitError}
            </p>
            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsLimitModalOpen(false);
                  navigate(
                    `/transfer/amount?${buildTransferSearchParams({
                      mode: query.mode,
                      accountNo: query.accountNo,
                      accountName: query.accountName,
                      recipientAccountNo: query.recipientAccountNo,
                      recipientBankName: query.recipientBankName,
                      recipientName: query.recipientName,
                    })}`,
                  );
                }}
                className="w-full rounded-[100px] bg-secondary py-4 text-[16px] font-bold text-white"
              >
                금액 다시 입력
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsLimitModalOpen(false);
                  navigate("/transfer/select");
                }}
                className="w-full rounded-[100px] bg-[#F2F4F7] py-4 text-[16px] font-bold text-[#4E5968]"
              >
                이체 화면으로 이동
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {isPinSheetOpen ? (
        <div className="fixed inset-0 z-[100]">
          <button
            type="button"
            onClick={closePinSheet}
            className="absolute inset-0 bg-black/35"
            aria-label="계좌 비밀번호 입력 닫기"
          />

          <section className="absolute bottom-0 left-1/2 z-10 flex w-full max-w-[480px] -translate-x-1/2 flex-col rounded-t-[32px] bg-white px-8 pb-4 pt-4 shadow-[0_-18px_40px_rgba(0,0,0,0.18)]">
            <h2 className="text-center text-[24px] font-bold tracking-[-0.03em] text-[#191F28]">
              계좌 비밀번호 입력
            </h2>

            <div className="mt-6 flex justify-center gap-4">
              {pinDots.map((filled, idx) => (
                <div
                  key={idx}
                  className={`h-4 w-4 rounded-full transition-colors ${
                    filled ? "bg-secondary" : "bg-[#D9DCE3]"
                  }`}
                />
              ))}
            </div>

            {submitError ? (
              <p className="mt-4 text-center text-[13px] font-medium text-[#C64B4B]">
                {submitError}
              </p>
            ) : null}

            {isSubmitting ? (
              <p className="mt-4 text-center text-[13px] font-medium text-[#6C7488]">
                {submittingMessage}
              </p>
            ) : null}

            <div className="mt-8 grid min-h-[256px] grid-cols-3 content-start gap-y-6">
              {keypadDigits.map((digit) => (
                <button
                  key={digit}
                  type="button"
                  onClick={() => appendPinDigit(digit)}
                  disabled={isSubmitting}
                  className="flex h-14 items-center justify-center rounded-xl text-[24px] font-normal text-[#191F28] transition-colors active:bg-[#F2F4F7] disabled:opacity-40"
                >
                  {digit}
                </button>
              ))}

              <div className="h-14" />

              <button
                type="button"
                onClick={() => appendPinDigit("0")}
                disabled={isSubmitting}
                className="flex h-14 items-center justify-center rounded-xl text-[24px] font-normal text-[#191F28] transition-colors active:bg-[#F2F4F7] disabled:opacity-40"
              >
                0
              </button>

              <button
                type="button"
                onClick={handleBackspace}
                disabled={isSubmitting}
                className="flex h-14 items-center justify-center rounded-xl text-[#191F28] transition-colors active:bg-[#F2F4F7] disabled:opacity-40"
                aria-label="계좌 비밀번호 삭제"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-7 w-7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 5H9.41a2 2 0 0 0-1.42.59L3.59 10a2 2 0 0 0 0 2.82l4.4 4.41a2 2 0 0 0 1.42.58H21a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2Z" />
                  <path d="m10 9 4 4" />
                  <path d="m14 9-4 4" />
                </svg>
              </button>
            </div>
          </section>
        </div>
      ) : null}
    </section>
  );
};

export default TransferConfirmPage;
