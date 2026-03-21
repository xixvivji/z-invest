import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { useTransferSetup } from "@/pages/transfer/shared/useTransferSetup";
import {
  formatAccountNo,
  formatKRW,
  formatSignedAmount,
  formatTransactionTime,
  getTransferAccent,
  getTransferDisplayName,
  groupTransfersByDate,
} from "@/pages/transfer/shared/transferUtils";
import transferInIcon from "@/shared/assets/icons/transfer-in.svg";
import transferSendIcon from "@/shared/assets/icons/transfer-send.svg";

function TransferIcon({ accent }: { accent: "in" | "out" }) {
  return (
    <img
      src={accent === "in" ? transferInIcon : transferSendIcon}
      alt=""
      aria-hidden="true"
      className="h-5 w-5 object-contain"
    />
  );
}

const TransferHistoryPage = () => {
  const { accountId } = useParams();
  const {
    transferSetup,
    transferSetupLoading,
    transferSetupError,
    reloadTransferSetup,
  } = useTransferSetup();

  const account = useMemo(() => {
    const accounts = transferSetup?.accounts ?? [];

    if (accounts.length === 0) {
      return null;
    }

    if (!accountId) {
      return accounts[0];
    }

    return (
      accounts.find(
        (item) =>
          item.accountNo === accountId || String(item.id) === accountId,
      ) ?? accounts[0]
    );
  }, [accountId, transferSetup?.accounts]);

  const groupedTransfers = useMemo(
    () => groupTransfersByDate(transferSetup?.recentTransfers ?? []),
    [transferSetup?.recentTransfers],
  );

  if (transferSetupLoading) {
    return (
      <section className="min-h-[calc(100vh-56px)] bg-white px-4 pb-10 pt-6">
        <div className="h-32 animate-pulse rounded-[24px] bg-[#F4F6FA]" />
        <div className="mt-6 h-48 animate-pulse rounded-[24px] bg-[#F4F6FA]" />
      </section>
    );
  }

  if (transferSetupError) {
    return (
      <section className="min-h-[calc(100vh-56px)] bg-white px-4 pb-10 pt-6">
        <div className="rounded-[24px] border border-[#F2D7D7] bg-[#FFF7F7] px-5 py-5">
          <p className="text-[16px] font-semibold text-[#B34A4A]">
            이체 내역을 불러오지 못했습니다.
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

  return (
    <section className="min-h-[calc(100vh-56px)] bg-white pb-[calc(96px+env(safe-area-inset-bottom))]">
      <main className="px-4 pb-24">
        <section className="flex flex-col items-center border-b-2 border-primary/80 px-2 py-10 text-center">
          <p className="mb-3 text-[14px] font-medium text-[#8D94A7]">
            {account ? formatAccountNo(account.accountNo) : "-"}
          </p>
          <h2 className="text-[32px] font-extrabold tracking-[-0.04em] text-primary">
            {account ? formatKRW(account.balance) : formatKRW(0)}
          </h2>
        </section>

        <div className="mb-5 mt-6 flex items-center justify-between">
          <h3 className="text-[19px] font-bold text-[#202435]">최근 이체 내역</h3>
          <span className="text-[13px] font-semibold text-[#8D94A7]">
            최근 10건
          </span>
        </div>

        {groupedTransfers.length === 0 ? (
          <section className="rounded-[24px] border border-dashed border-[#E2E6EE] bg-[#FAFBFD] px-5 py-10 text-center">
            <p className="text-[15px] font-semibold text-[#4C5568]">
              아직 조회된 이체 내역이 없습니다.
            </p>
            <p className="mt-2 text-[13px] leading-6 text-[#7A8395]">
              첫 이체를 진행하면 최근 이체 내역이 여기에 표시됩니다.
            </p>
          </section>
        ) : (
          groupedTransfers.map((group) => (
            <section key={group.label} className="mb-6">
              <p className="mb-3 px-1 text-[14px] font-bold text-[#8D94A7]">
                {group.label}
              </p>
              <div className="space-y-5">
                {group.items.map((item, index) => {
                  const accent = getTransferAccent(item.transactionType);

                  return (
                    <article
                      key={item.transactionUniqueNo ?? `${group.label}-${index}`}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-4">
                        <span
                          className={`flex h-11 w-11 items-center justify-center rounded-full ${
                            accent === "in"
                              ? "bg-primary/10 text-primary"
                              : "bg-[#ECEEF3] text-[#2F3443]"
                          }`}
                        >
                          <TransferIcon accent={accent} />
                        </span>
                        <div>
                          <p className="text-[16px] font-extrabold text-[#202435]">
                            {getTransferDisplayName(item)}
                          </p>
                          <p className="mt-0.5 text-[13px] text-[#7F8699]">
                            {formatTransactionTime(item.transactionTime)}
                          </p>
                        </div>
                      </div>
                      <p
                        className={`text-[16px] font-extrabold ${
                          accent === "in" ? "text-primary" : "text-[#2B2F3D]"
                        }`}
                      >
                        {formatSignedAmount(item.amount, accent)}
                      </p>
                    </article>
                  );
                })}
              </div>
            </section>
          ))
        )}
      </main>

      <div className="fixed bottom-0 left-1/2 w-full max-w-[420px] -translate-x-1/2 bg-gradient-to-t from-[#F8F8FA] via-[#F8F8FA]/92 to-transparent p-4">
        <Link
          to={
            account
              ? `/transfer/select?accountNo=${encodeURIComponent(account.accountNo)}`
              : "/transfer/select"
          }
          className="flex h-14 w-full items-center justify-center rounded-[14px] bg-primary text-lg font-bold text-white shadow-lg shadow-[#A7D77D]/20"
        >
          이체하기
        </Link>
      </div>
    </section>
  );
};

export default TransferHistoryPage;
