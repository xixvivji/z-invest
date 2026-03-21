import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useTransferSetup } from "@/pages/transfer/shared/useTransferSetup";
import {
  buildTransferSearchParams,
  formatAccountNo,
  formatKRW,
  formatNumber,
  readTransferFlowQuery,
} from "@/pages/transfer/shared/transferUtils";

function parseSafe(value: string) {
  const num = Number(value);

  if (Number.isNaN(num) || num < 0) {
    return 0;
  }

  return Math.floor(num);
}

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
  const [amount, setAmount] = useState(query.amount);

  const account = useMemo(() => {
    const accounts = transferSetup?.accounts ?? [];

    if (accounts.length === 0) {
      return null;
    }

    return accounts.find((item) => item.accountNo === query.accountNo) ?? null;
  }, [query.accountNo, transferSetup?.accounts]);

  const hasRecipient =
    Boolean(query.recipientAccountNo) &&
    Boolean(query.recipientBankName) &&
    Boolean(query.recipientName);

  const canSubmit =
    Boolean(account) && amount > 0 && amount <= (account?.balance ?? 0);
  const formattedInput = useMemo(
    () => (amount > 0 ? formatNumber(amount) : ""),
    [amount],
  );

  const appendDigit = (token: string) => {
    setAmount((prev) => {
      const maxAmount = account?.balance ?? Number.MAX_SAFE_INTEGER;
      const next = parseSafe(`${prev}${token}`);

      return Math.min(next, maxAmount);
    });
  };

  const handleQuickAdd = (step: number) => {
    setAmount((prev) => {
      const maxAmount = account?.balance ?? Number.MAX_SAFE_INTEGER;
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
        accountNo: account.accountNo,
        accountName: account.accountName,
        recipientAccountNo: query.recipientAccountNo,
        recipientBankName: query.recipientBankName,
        recipientName: query.recipientName,
        amount,
      })}`,
    );
  };

  if (transferSetupLoading) {
    return (
      <section className="flex h-[calc(100vh-56px)] flex-col bg-white px-5 pb-4 pt-6">
        <div className="h-28 animate-pulse rounded-[24px] bg-[#F4F6FA]" />
        <div className="mt-8 h-24 animate-pulse rounded-[24px] bg-[#F4F6FA]" />
        <div className="mt-auto h-14 animate-pulse rounded-[24px] bg-[#F4F6FA]" />
      </section>
    );
  }

  if (transferSetupError) {
    return (
      <section className="flex min-h-[calc(100vh-56px)] flex-col bg-white px-5 py-8">
        <div className="rounded-[24px] border border-[#F2D7D7] bg-[#FFF7F7] px-5 py-5">
          <p className="text-[16px] font-semibold text-[#B34A4A]">
            이체 정보를 불러오지 못했습니다.
          </p>
          <p className="mt-2 text-[13px] leading-6 text-[#8C6060]">
            {transferSetupError}
          </p>
          <button
            type="button"
            onClick={() => void reloadTransferSetup()}
            className="mt-4 rounded-full bg-white px-4 py-2 text-[12px] font-bold text-[#B34A4A]"
          >
            다시 시도
          </button>
        </div>
      </section>
    );
  }

  if (!account || !hasRecipient) {
    return (
      <section className="flex min-h-[calc(100vh-56px)] flex-col bg-white px-5 py-8">
        <div className="rounded-[24px] border border-[#E5EAF2] bg-[#FAFBFD] px-5 py-5">
          <p className="text-[16px] font-semibold text-[#252B3B]">
            이체 대상 정보가 없습니다.
          </p>
          <p className="mt-2 text-[13px] leading-6 text-[#6F7890]">
            수취인 계좌를 다시 선택해주세요.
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
    <section className="flex h-[calc(100vh-56px)] flex-col overflow-hidden bg-white">
      <div className="px-10 pt-3">
        <div className="rounded-[24px] border border-[#E5E8F0] bg-secondary/10 px-5 py-4 text-center">
          <p className="text-[22px] font-bold tracking-[-0.04em] text-[#232638]">
            {query.recipientName}
          </p>
          <p className="mt-3 text-[13px] font-semibold text-[#97A0B5]">
            {query.recipientBankName} {formatAccountNo(query.recipientAccountNo)}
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
                {amount > 0 ? `${formattedInput}원` : "보낼 금액"}
              </p>
            </div>
          </div>

          <div className="mt-10 rounded-[22px] border border-[#E8EBF1] bg-white px-4 py-4 shadow-[0_4px_12px_rgba(32,36,53,0.03)]">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[15px] font-medium text-[#2C3040]">
                  {account.accountName}
                </p>
                <p className="mt-1 text-[12px] text-[#8D94A7]">
                  {formatAccountNo(account.accountNo)}
                </p>
              </div>
              <p className="text-[15px] font-medium tracking-[-0.03em] text-[#232638]">
                {formatKRW(account.balance)}
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-4 gap-3">
            <button
              type="button"
              onClick={() => handleQuickAdd(10_000)}
              className="h-8 rounded-full bg-[#F0F2F7] text-[13px] font-bold text-[#666D80]"
            >
              +1만
            </button>
            <button
              type="button"
              onClick={() => handleQuickAdd(50_000)}
              className="h-8 rounded-full bg-[#F0F2F7] text-[13px] font-bold text-[#666D80]"
            >
              +5만
            </button>
            <button
              type="button"
              onClick={() => handleQuickAdd(100_000)}
              className="h-8 rounded-full bg-[#F0F2F7] text-[13px] font-bold text-[#666D80]"
            >
              +10만
            </button>
            <button
              type="button"
              onClick={() => setAmount(account.balance)}
              className="h-8 rounded-full bg-secondary/30 text-[13px] font-bold text-secondary"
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
            className="h-14 w-full rounded-[24px] bg-secondary text-[17px] font-bold text-white transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            다음
          </button>
        </div>
      </div>
    </section>
  );
};

export default TransferAmountPage;
