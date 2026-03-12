import { useMemo } from "react";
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
    name: "이콩님",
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
  const accountId = searchParams.get("account") ?? "primary-z";
  const recipientId = searchParams.get("recipient") ?? transferRecipients[0].id;
  const amount = parseAmount(searchParams.get("amount"));

  const account = useMemo(
    () => transferAccounts.find((item) => item.id === accountId) ?? transferAccounts[0],
    [accountId],
  );
  const recipient = useMemo(
    () => transferRecipients.find((item) => item.id === recipientId) ?? transferRecipients[0],
    [recipientId],
  );

  const canSubmit = amount > 0;

  const handleSubmit = () => {
    if (!canSubmit) return;

    navigate(
      `/transfer/complete?account=${account.id}&recipient=${recipient.id}&amount=${amount}`,
    );
  };

  return (
    <section className="min-h-screen bg-white">
      <main className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col px-6 pb-12">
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
            onClick={handleSubmit}
            disabled={!canSubmit}
            className="h-[60px] rounded-[24px] bg-[#B5E68C] text-[18px] font-bold text-white shadow-[0_14px_28px_rgba(181,230,140,0.3)] active:bg-[#AADB82]"
          >
            보내기
          </Button>
        </section>
      </main>
    </section>
  );
};

export default TransferConfirmPage;
