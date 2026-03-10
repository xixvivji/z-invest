import { useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

type TransferRecipient = {
  id: string;
  name: string;
};

const transferRecipients: TransferRecipient[] = [
  { id: "r1", name: "김투자" },
  { id: "r2", name: "이뱅크" },
  { id: "r3", name: "박페이" },
];

function formatKRW(value: number) {
  return new Intl.NumberFormat("ko-KR", {
    style: "currency",
    currency: "KRW",
    maximumFractionDigits: 0,
  }).format(value);
}

const TransferCompletePage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const accountId = searchParams.get("account") ?? "primary-z";
  const recipientId = searchParams.get("recipient") ?? transferRecipients[0].id;
  const amount = Number(searchParams.get("amount") ?? "0");

  const recipient = useMemo(
    () => transferRecipients.find((item) => item.id === recipientId) ?? transferRecipients[0],
    [recipientId],
  );

  const moveToHistory = () => {
    navigate(`/transfer/history/${accountId}`);
  };

  return (
    <section className="flex min-h-[calc(100vh-56px)] w-full flex-col overflow-hidden bg-white">
      <main className="flex flex-grow flex-col items-center px-4 pt-16">
        <img
          src="/images/Logo-success.png"
          alt="송금 성공"
          className="h-[150px] w-[150px] object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.12)]"
        />

        <h1 className="mt-6 text-center text-[24px] font-extrabold leading-tight text-[#A7D77D]">
          송금 완료!
        </h1>

        <div className="mt-24 flex w-full max-w-[320px] flex-col items-center rounded-[20px] border border-[#ECEEF3] bg-white px-6 py-6 shadow-[0_8px_20px_rgba(35,38,56,0.05)]">
          <p className="text-[14px] font-medium text-[#8F97AA]">받는 사람</p>
          <p className="mt-2 text-[22px] font-extrabold text-[#232638]">
            {recipient.name}
          </p>
          <div className="mt-4 h-px w-8 bg-[#E7EAF1]" />
          <p className="mt-5 text-[16px] font-extrabold tracking-[-0.03em] text-[#232638]">
            {formatKRW(Math.max(0, amount))}
            <span className="ml-1 text-[14px] font-bold text-[#4C5163]">원</span>
          </p>
        </div>

        <div className="flex-1" />
      </main>

      <div className="bg-white p-4 pb-10">
        <button
          type="button"
          onClick={moveToHistory}
          className="flex h-14 w-full items-center justify-center rounded-[16px] bg-[#A7D77D] text-[18px] font-bold text-white shadow-[0_10px_18px_rgba(167,215,125,0.32)]"
        >
          확인
        </button>
      </div>
    </section>
  );
};

export default TransferCompletePage;
