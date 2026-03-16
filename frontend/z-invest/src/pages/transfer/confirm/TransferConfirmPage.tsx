import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/shared/ui/button/Button";

type TransferAccount = {
  id: string;
  name: string;
};

type TransferRecipient = {
  id: string;
  name: string;
  bank: string;
};

const PIN_LENGTH = 4;
const keypadDigits = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

const transferAccounts: TransferAccount[] = [
  {
    id: "primary-z",
    name: "Z맘대로",
  },
];

const transferRecipients: TransferRecipient[] = [
  {
    id: "r1",
    name: "김토스",
    bank: "토스뱅크",
  },
  {
    id: "r2",
    name: "이체님",
    bank: "카카오뱅크",
  },
  {
    id: "r3",
    name: "박페이",
    bank: "신한은행",
  },
];

function parseAmount(value: string | null) {
  const parsed = Number(value ?? "0");
  if (Number.isNaN(parsed) || parsed < 0) return 0;
  return Math.floor(parsed);
}

function formatAmount(value: number) {
  return new Intl.NumberFormat("ko-KR").format(value);
}

const TransferConfirmPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isPinSheetOpen, setIsPinSheetOpen] = useState(false);
  const [pin, setPin] = useState("");

  const accountId = searchParams.get("account") ?? transferAccounts[0].id;
  const recipientId = searchParams.get("recipient") ?? transferRecipients[0].id;
  const amount = parseAmount(searchParams.get("amount"));

  const account = useMemo(
    () =>
      transferAccounts.find((item) => item.id === accountId) ??
      transferAccounts[0],
    [accountId],
  );

  const recipient = useMemo(
    () =>
      transferRecipients.find((item) => item.id === recipientId) ??
      transferRecipients[0],
    [recipientId],
  );

  const canSubmit = amount > 0;
  const pinDots = Array.from(
    { length: PIN_LENGTH },
    (_, idx) => idx < pin.length,
  );

  useEffect(() => {
    if (!isPinSheetOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isPinSheetOpen]);

  useEffect(() => {
    if (!isPinSheetOpen || pin.length < PIN_LENGTH) return;

    const timeoutId = window.setTimeout(() => {
      setIsPinSheetOpen(false);
      setPin("");
      navigate(
        `/transfer/complete?account=${account.id}&recipient=${recipient.id}&amount=${amount}`,
      );
    }, 150);

    return () => window.clearTimeout(timeoutId);
  }, [account.id, amount, isPinSheetOpen, navigate, pin.length, recipient.id]);

  const openPinSheet = () => {
    if (!canSubmit) return;
    setPin("");
    setIsPinSheetOpen(true);
  };

  const closePinSheet = () => {
    setPin("");
    setIsPinSheetOpen(false);
  };

  const appendPinDigit = (digit: string) => {
    setPin((prev) => {
      if (prev.length >= PIN_LENGTH) return prev;
      return `${prev}${digit}`;
    });
  };

  const handleBackspace = () => {
    setPin((prev) => prev.slice(0, -1));
  };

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
            이대로 보낼까요?
          </h1>
        </section>

        <section className="mb-auto rounded-[24px] border border-gray-50 bg-[#F8F9FB] px-6 py-2 shadow-sm">
          <div className="flex items-center justify-between gap-4 border-b border-gray-100 py-4">
            <span className="text-base font-medium text-[#8B95A1]">
              받는 사람
            </span>
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E8F3FF] text-[10px] font-bold text-[#3182F6]">
                {recipient.bank.slice(0, 1)}
              </div>
              <span className="text-right text-lg font-bold text-[#333D4B]">
                {recipient.name} ({recipient.bank})
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 border-b border-gray-100 py-4">
            <span className="text-base font-medium text-[#8B95A1]">
              보낼 금액
            </span>
            <span className="text-xl font-bold text-[#191F28]">
              {formatAmount(amount)} 원
            </span>
          </div>

          <div className="flex items-center justify-between gap-4 py-4">
            <span className="text-base font-medium text-[#8B95A1]">
              출금 계좌
            </span>
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#EBF4FF] text-[12px] font-bold text-[#4E97FF]">
                Z
              </div>
              <span className="text-base font-medium text-[#4E5968]">
                {account.name}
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
              비밀번호 인증이 필요합니다.
            </p>
          </div>

          <Button
            type="button"
            onClick={openPinSheet}
            disabled={!canSubmit}
            variant="secondary"
            className="h-[60px] rounded-[100px] text-[18px] shadow-[0_14px_28px_rgba(45,201,142,0.3)]"
          >
            보내기
          </Button>
        </section>
      </main>

      {isPinSheetOpen ? (
        <div className="fixed inset-0 z-[100]">
          <button
            type="button"
            onClick={closePinSheet}
            className="absolute inset-0 bg-black/35"
            aria-label="비밀번호 입력 닫기"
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

            <div className="mt-8 grid min-h-[256px] grid-cols-3 content-start gap-y-6">
              {keypadDigits.map((digit) => (
                <button
                  key={digit}
                  type="button"
                  onClick={() => appendPinDigit(digit)}
                  className="flex h-14 items-center justify-center rounded-xl text-[24px] font-normal text-[#191F28] transition-colors active:bg-[#F2F4F7]"
                >
                  {digit}
                </button>
              ))}

              <div className="h-14" />

              <button
                type="button"
                onClick={() => appendPinDigit("0")}
                className="flex h-14 items-center justify-center rounded-xl text-[24px] font-normal text-[#191F28] transition-colors active:bg-[#F2F4F7]"
              >
                0
              </button>

              <button
                type="button"
                onClick={handleBackspace}
                className="flex h-14 items-center justify-center rounded-xl text-[#191F28] transition-colors active:bg-[#F2F4F7]"
                aria-label="비밀번호 지우기"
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
