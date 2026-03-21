import { useNavigate, useSearchParams } from "react-router-dom";
import {
  formatAccountNo,
  formatKRW,
  formatTransactionTime,
  readTransferFlowQuery,
} from "@/pages/transfer/shared/transferUtils";

const TransferCompletePage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const query = readTransferFlowQuery(searchParams);

  const moveToHistory = () => {
    navigate(
      query.accountNo ? `/transfer/history/${query.accountNo}` : "/transfer/history",
    );
  };

  return (
    <section className="flex min-h-[calc(100vh-56px)] w-full flex-col overflow-hidden bg-white">
      <main className="flex flex-grow flex-col items-center px-4 pt-24">
        <img
          src="/images/Logo-success.png"
          alt="이체 성공"
          className="h-[100px] w-[100px] object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.12)]"
        />

        <h1 className="mt-6 text-center text-[24px] font-extrabold leading-tight text-secondary">
          이체 완료
        </h1>

        <div className="mt-14 flex w-full max-w-[320px] flex-col items-center rounded-[20px] border border-[#ECEEF3] bg-white px-6 py-6 shadow-[0_8px_20px_rgba(35,38,56,0.05)]">
          <p className="text-[14px] font-medium text-[#8F97AA]">받는 분</p>
          <p className="mt-2 text-[19px] font-extrabold text-[#232638]">
            {query.recipientName || "수취인"}
          </p>
          <p className="mt-2 text-[13px] text-[#8F97AA]">
            {query.recipientBankName} {formatAccountNo(query.recipientAccountNo)}
          </p>
          <div className="mt-4 h-px w-8 bg-[#E7EAF1]" />
          <p className="mt-5 text-[25px] font-extrabold tracking-[-0.03em] text-secondary">
            {formatKRW(query.amount)}
          </p>
          {query.transactionDate || query.transactionTime ? (
            <p className="mt-3 text-[12px] text-[#8F97AA]">
              {query.transactionDate || "-"} {formatTransactionTime(query.transactionTime)}
            </p>
          ) : null}
        </div>

        <button
          type="button"
          onClick={moveToHistory}
          className="mt-6 h-14 w-full max-w-[320px] rounded-[16px] bg-secondary text-[18px] font-bold text-white shadow-[0_14px_28px_rgba(45,201,142,0.3)]"
        >
          확인
        </button>
      </main>
    </section>
  );
};

export default TransferCompletePage;
