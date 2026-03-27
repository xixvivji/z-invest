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
    if (accounts.length === 0) return null;
    if (!accountId) return accounts[0];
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
      <div className="min-h-screen bg-[#F7F8FB] px-4 pt-6 pb-10">
        <div className="h-40 animate-pulse rounded-[28px] bg-white shadow-[0_4px_16px_rgba(31,36,53,0.06)]" />
        <div className="mt-5 h-10 w-32 animate-pulse rounded-full bg-white" />
        <div className="mt-4 space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-[20px] bg-white shadow-[0_2px_8px_rgba(31,36,53,0.04)]" />
          ))}
        </div>
      </div>
    );
  }

  if (transferSetupError) {
    return (
      <div className="min-h-screen bg-[#F7F8FB] px-4 pt-6 pb-10">
        <div className="rounded-[24px] border border-[#F2D4D4] bg-[#FFF7F7] px-5 py-6 text-center">
          <p className="text-[15px] font-semibold text-[#B34A4A]">이체 내역을 불러오지 못했습니다.</p>
          <p className="mt-2 text-[13px] leading-6 text-[#8C6060]">{transferSetupError}</p>
          <button
            type="button"
            onClick={() => void reloadTransferSetup()}
            className="mt-4 rounded-full bg-[#B34A4A] px-5 py-2 text-[13px] font-bold text-white"
          >
            다시 시도
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F8FB] pb-[calc(96px+env(safe-area-inset-bottom,0px))]">
      <div className="px-4 pt-4">
        {/* 계좌 카드 */}
        <div className="relative overflow-hidden rounded-[28px] bg-[linear-gradient(135deg,#4B4E78_0%,#5F6CC8_52%,#8F88F1_100%)] px-6 py-6 shadow-[0_12px_32px_rgba(95,108,200,0.22)]">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_40%),radial-gradient(circle_at_bottom_left,rgba(255,255,255,0.10),transparent_35%)]" />
          <div className="relative z-10">
            <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-white/60">
              내 계좌
            </p>
            <p className="mt-1 text-[14px] font-medium text-white/80">
              {account ? formatAccountNo(account.accountNo) : "-"}
            </p>
            <p className="mt-4 text-[30px] font-extrabold tracking-[-0.04em] text-white">
              {account ? formatKRW(account.balance) : "0"}
            </p>
            <p className="mt-1 text-[12px] font-medium text-white/50">잔액</p>
          </div>
        </div>

        {/* 이체 내역 */}
        <div className="mt-6">
          <div className="mb-4 flex items-center justify-between px-1">
            <h2 className="text-[17px] font-bold tracking-[-0.02em] text-[#1F2435]">
              최근 이체 내역
            </h2>
            <span className="rounded-full bg-white px-3 py-1 text-[12px] font-semibold text-[#8B92A3] shadow-[0_1px_4px_rgba(31,36,53,0.06)]">
              최근 10건
            </span>
          </div>

          {groupedTransfers.length === 0 ? (
            <div className="rounded-[24px] border border-dashed border-[#D8DCE8] bg-white px-5 py-12 text-center shadow-[0_2px_8px_rgba(31,36,53,0.04)]">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#F0EEFF]">
                <img src={transferSendIcon} alt="" aria-hidden="true" className="h-6 w-6 opacity-60" />
              </div>
              <p className="text-[15px] font-semibold text-[#4C5568]">
                이체 내역이 없습니다
              </p>
              <p className="mt-1.5 text-[13px] leading-5 text-[#9AA1B4]">
                첫 이체를 진행하면 여기에 표시됩니다
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {groupedTransfers.map((group) => (
                <div key={group.label}>
                  <p className="mb-2 px-1 text-[13px] font-bold text-[#9AA1B4]">
                    {group.label}
                  </p>
                  <div className="overflow-hidden rounded-[24px] bg-white shadow-[0_2px_10px_rgba(31,36,53,0.05)]">
                    {group.items.map((item, index) => {
                      const accent = getTransferAccent(item.transactionType);
                      return (
                        <article
                          key={item.transactionUniqueNo ?? `${group.label}-${index}`}
                          className={`flex items-center gap-3 px-4 py-3.5 ${
                            index !== group.items.length - 1
                              ? "border-b border-[#F2F3F7]"
                              : ""
                          }`}
                        >
                          <div className="flex min-w-0 flex-1 items-center gap-3">
                            <span
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                                accent === "in"
                                  ? "bg-[#EEF0FF] text-primary"
                                  : "bg-[#F2F3F7] text-[#5E6475]"
                              }`}
                            >
                              <TransferIcon accent={accent} />
                            </span>
                            <div className="min-w-0 flex-1">
                              <p
                                className="truncate text-[14px] font-semibold text-[#1F2435]"
                                title={getTransferDisplayName(item)}
                              >
                                {getTransferDisplayName(item)}
                              </p>
                              <p className="mt-0.5 text-[12px] font-medium text-[#9AA1B4]">
                                {formatTransactionTime(item.transactionTime)}
                              </p>
                            </div>
                          </div>
                          <p
                            className={`shrink-0 whitespace-nowrap text-right text-[15px] font-bold ${
                              accent === "in" ? "text-primary" : "text-[#2B2F3D]"
                            }`}
                          >
                            {formatSignedAmount(item.amount, accent)}
                          </p>
                        </article>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 하단 이체하기 버튼 */}
      <div className="fixed bottom-0 left-1/2 w-full max-w-[420px] -translate-x-1/2 px-4 pb-[calc(16px+env(safe-area-inset-bottom,0px))] pt-4 bg-gradient-to-t from-[#F7F8FB] via-[#F7F8FB]/90 to-transparent">
        <Link
          to={
            account
              ? `/transfer/select?accountNo=${encodeURIComponent(account.accountNo)}`
              : "/transfer/select"
          }
          className="flex h-14 w-full items-center justify-center rounded-[16px] bg-primary text-[16px] font-bold text-white shadow-[0_8px_24px_rgba(95,108,200,0.30)]"
        >
          이체하기
        </Link>
      </div>
    </div>
  );
};

export default TransferHistoryPage;
