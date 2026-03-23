type StockStatsProps = {
  marketCap?: number | null;
  per?: number | null;
  pbr?: number | null;
  holdingSummary?: {
    averagePrice: number;
    profitRate: number;
    profitLoss: number;
  } | null;
};

const formatNumber = (
  value?: number | null,
  maximumFractionDigits: number = 2,
) => {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return "-";
  }

  return value.toLocaleString("ko-KR", { maximumFractionDigits });
};

const formatCurrency = (value?: number | null) => {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return "-";
  }

  return `${value.toLocaleString("ko-KR")}원`;
};

const formatSignedCurrency = (value?: number | null) => {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return "-";
  }

  const sign = value > 0 ? "+" : value < 0 ? "-" : "";
  return `${sign}${Math.abs(value).toLocaleString("ko-KR")}원`;
};

const formatSignedRate = (value?: number | null) => {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return "-";
  }

  const sign = value > 0 ? "+" : value < 0 ? "-" : "";
  return `${sign}${Math.abs(value).toFixed(2)}%`;
};

const getProfitToneClass = (value: number) => {
  if (value > 0) return "text-red-500";
  if (value < 0) return "text-blue-500";
  return "text-slate-900";
};

export default function StockStats({
  marketCap,
  per,
  pbr,
  holdingSummary,
}: StockStatsProps) {
  const profitToneClass = holdingSummary
    ? getProfitToneClass(holdingSummary.profitLoss)
    : "text-slate-900";

  return (
    <section className="mt-6 px-4">
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border bg-white p-3 text-center shadow-sm">
          <div className="text-xs text-gray-400">시가총액</div>
          <div className="font-semibold">{formatNumber(marketCap, 0)}</div>
        </div>

        <div className="rounded-xl border bg-white p-3 text-center shadow-sm">
          <div className="text-xs text-gray-400">PER</div>
          <div className="font-semibold">{formatNumber(per)}</div>
        </div>

        <div className="rounded-xl border bg-white p-3 text-center shadow-sm">
          <div className="text-xs text-gray-400">PBR</div>
          <div className="font-semibold">{formatNumber(pbr)}</div>
        </div>
      </div>

      {holdingSummary ? (
        <div className="mt-4 overflow-hidden rounded-[24px] border border-[#E7E8F2] bg-[linear-gradient(135deg,#F9F7FF_0%,#FFFFFF_65%)] p-5 shadow-[0_12px_32px_rgba(70,72,212,0.08)]">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[12px] font-semibold tracking-[0.08em] text-[#8B90A0]">
                MY POSITION
              </p>
              <h3 className="mt-1 text-[18px] font-bold tracking-[-0.03em] text-[#20253A]">
                보유 중인 종목입니다
              </h3>
            </div>
            <div
              className={`rounded-full px-3 py-1 text-[12px] font-bold ${profitToneClass} bg-white/90`}
            >
              {formatSignedRate(holdingSummary.profitRate)}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3">
            <div className="rounded-[18px] bg-white px-4 py-3 shadow-sm">
              <p className="text-[11px] font-medium text-[#9AA0B4]">평균단가</p>
              <p className="mt-2 text-[15px] font-bold tracking-[-0.03em] text-[#20253A]">
                {formatCurrency(holdingSummary.averagePrice)}
              </p>
            </div>

            <div className="rounded-[18px] bg-white px-4 py-3 shadow-sm">
              <p className="text-[11px] font-medium text-[#9AA0B4]">수익률</p>
              <p
                className={`mt-2 text-[15px] font-bold tracking-[-0.03em] ${profitToneClass}`}
              >
                {formatSignedRate(holdingSummary.profitRate)}
              </p>
            </div>

            <div className="rounded-[18px] bg-white px-4 py-3 shadow-sm">
              <p className="text-[11px] font-medium text-[#9AA0B4]">수익금</p>
              <p
                className={`mt-2 text-[15px] font-bold tracking-[-0.03em] ${profitToneClass}`}
              >
                {formatSignedCurrency(holdingSummary.profitLoss)}
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
