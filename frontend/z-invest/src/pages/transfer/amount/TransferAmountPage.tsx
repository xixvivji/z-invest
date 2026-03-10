import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

type AccountItem = {
  id: string;
  name: string;
  accountNumber: string;
  balanceKRW: number;
};

type TransferRecipient = {
  id: string;
  name: string;
  bank: string;
  accountNumber: string;
  avatarUrl: string;
};

const accountItems: AccountItem[] = [
  {
    id: "primary-z",
    name: "Z맘대로",
    accountNumber: "110-1234-5678",
    balanceKRW: 1500000,
  },
];

const transferRecipients: TransferRecipient[] = [
  {
    id: "r1",
    name: "김투자",
    bank: "신한",
    accountNumber: "111-2345-6789",
    avatarUrl:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
  },
  {
    id: "r2",
    name: "이뱅크",
    bank: "카카오뱅크",
    accountNumber: "333-110-776655",
    avatarUrl:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
  },
  {
    id: "r3",
    name: "박페이",
    bank: "토스뱅크",
    accountNumber: "100-998-445566",
    avatarUrl:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80",
  },
];

function parseSafe(value: string) {
  const num = Number(value);
  if (Number.isNaN(num) || num < 0) return 0;
  return Math.floor(num);
}

function formatKRW(value: number) {
  return new Intl.NumberFormat("ko-KR").format(value);
}

function formatAccountKRW(value: number) {
  return new Intl.NumberFormat("ko-KR", {
    style: "currency",
    currency: "KRW",
    maximumFractionDigits: 0,
  }).format(value);
}

const TransferAmountPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const accountId = searchParams.get("account") ?? "primary-z";
  const recipientId = searchParams.get("recipient") ?? transferRecipients[0].id;
  const account =
    accountItems.find((item) => item.id === accountId) ?? accountItems[0];
  const recipient =
    transferRecipients.find((item) => item.id === recipientId) ??
    transferRecipients[0];
  const [amount, setAmount] = useState(0);

  const canSubmit = amount > 0 && amount <= account.balanceKRW;
  const formattedInput = useMemo(
    () => (amount > 0 ? formatKRW(amount) : ""),
    [amount],
  );

  const appendDigit = (token: string) => {
    setAmount((prev) => {
      const next = parseSafe(`${prev}${token}`);
      return Math.min(next, account.balanceKRW);
    });
  };

  const handleQuickAdd = (step: number) => {
    setAmount((prev) => Math.min(account.balanceKRW, prev + step));
  };

  const handleBackspace = () => {
    setAmount((prev) => Math.floor(prev / 10));
  };

  const handleNext = () => {
    if (!canSubmit) return;
    navigate(
      `/transfer/complete?account=${account.id}&recipient=${recipient.id}&amount=${amount}`,
    );
  };

  return (
    <section className="flex h-[calc(100vh-56px)] flex-col overflow-hidden bg-white">
      <div className="px-5 pt-3">
        <div className="rounded-[24px] border border-[#E5E8F0] bg-[#FBFBFD] px-5 py-6 text-center">
          <p className="text-[22px] font-extrabold tracking-[-0.04em] text-[#232638]">
            {recipient.name}
          </p>
          <p className="mt-3 text-[13px] font-semibold text-[#97A0B5]">
            {recipient.bank} {recipient.accountNumber}
          </p>
        </div>
      </div>

      <div className="flex flex-1 flex-col px-5 pt-8">
        <div className="flex flex-1 flex-col justify-center">
          <div className="text-center">
            <div className="min-h-[56px]">
              <p
                className={`text-[28px] font-extrabold tracking-[-0.04em] ${
                  amount > 0 ? "text-[#232638]" : "text-[#C4CBD9]"
                }`}
              >
                {amount > 0 ? `₩${formattedInput}` : "₩ 보낼 금액"}
              </p>
            </div>
          </div>

          <div className="mt-10 rounded-[22px] border border-[#E8EBF1] bg-white px-4 py-4 shadow-[0_4px_12px_rgba(32,36,53,0.03)]">
            <div className="flex items-center justify-between gap-4">
              <p className="text-[15px] font-extrabold text-[#2C3040]">
                {account.name}
              </p>
              <p className="text-[15px] font-extrabold tracking-[-0.03em] text-[#232638]">
                {formatAccountKRW(account.balanceKRW)}
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => handleQuickAdd(10000)}
              className="h-8 rounded-full bg-[#F0F2F7] text-[13px] font-bold text-[#666D80]"
            >
              +1만
            </button>
            <button
              type="button"
              onClick={() => handleQuickAdd(50000)}
              className="h-8 rounded-full bg-[#F0F2F7] text-[13px] font-bold text-[#666D80]"
            >
              +5만
            </button>
            <button
              type="button"
              onClick={() => handleQuickAdd(100000)}
              className="h-8 rounded-full bg-[#F0F2F7] text-[13px] font-bold text-[#666D80]"
            >
              +10만
            </button>
            <button
              type="button"
              onClick={() => setAmount(account.balanceKRW)}
              className="h-8 rounded-full bg-[#EEF7E5] text-[13px] font-bold text-[#9ACB69]"
            >
              전액
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white px-5 pb-4">
        <div className="grid w-full grid-cols-3 border-t border-[#ECEEF3] pt-2">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9", "00", "0"].map(
            (key) => (
              <button
                key={key}
                type="button"
                onClick={() => appendDigit(key)}
                className="py-3 text-[22px] font-medium text-[#232638]"
              >
                {key}
              </button>
            ),
          )}
          <button
            type="button"
            onClick={handleBackspace}
            className="flex items-center justify-center py-3 text-[#8F97AA]"
            aria-label="삭제"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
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

        <div className="pt-3">
          <button
            type="button"
            onClick={handleNext}
            disabled={!canSubmit}
            className="h-14 w-full rounded-[24px] bg-[#C7E3B1] text-[17px] font-bold text-white transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            다음
          </button>
        </div>
      </div>
    </section>
  );
};

export default TransferAmountPage;
