import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import sendConfirmIcon from "@/shared/assets/icons/send_confirm.svg";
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
  const pinDots = Array.from({ length: PIN_LENGTH }, (_, idx) => idx < pin.length);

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
          <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#F3FCEF]">
            <img
              src={sendConfirmIcon}
              alt=""
              aria-hidden="true"
              className="h-8 w-8 object-contain"
            />
          </div>

          <h1 className="text-[26px] font-bold tracking-[-0.03em] text-[#191F28]">
            이대로 보낼까요?
          </h1>
        </section>

        <section className="mb-auto rounded-[24px] border border-gray-50 bg-[#F8F9FB] px-6 py-2 shadow-sm">
          <div className="flex items-center justify-between gap-4 border-b border-gray-100 py-4">
            <span className="text-base font-medium text-[#8B95A1]">받는 사람</span>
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
            <span className="text-base font-medium text-[#8B95A1]">보낼 금액</span>
            <span className="text-xl font-bold text-[#191F28]">
              {formatAmount(amount)} 원
            </span>
          </div>

          <div className="flex items-center justify-between gap-4 py-4">
            <span className="text-base font-medium text-[#8B95A1]">출금 계좌</span>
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
            className="h-[60px] rounded-[24px] text-[18px] shadow-[0_14px_28px_rgba(181,230,140,0.3)]"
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
                    filled ? "bg-[#A7D77D]" : "bg-[#D9DCE3]"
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
