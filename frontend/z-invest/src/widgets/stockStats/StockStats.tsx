type StockStatsProps = {
  marketCap?: number | null;
  per?: number | null;
  pbr?: number | null;
  holdingSummary?: {
    quantity: number;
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

const formatMarketCap = (value?: number | null) => {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return "-";
  }
  const totalWon = value * 1_0000_0000; // 억원을 원으로 변환

  const jo = 1_0000_0000_0000;
  const eok = 1_0000_0000;

  if (totalWon >= jo) {
    const joValue = totalWon / jo; // 소수점 계산을 위해 Math.floor 제거
    return `${joValue.toFixed(1).toLocaleString("ko-KR")}조원`;
  }

  if (totalWon >= eok) {
    const eokValue = Math.floor(totalWon / eok);
    return `${eokValue.toLocaleString("ko-KR")}억원`;
  }

  return `${totalWon.toLocaleString("ko-KR")}원`;
};

const formatCurrency = (value?: number | null) => {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return "-";
  }

  return `${value.toLocaleString("ko-KR")}원`;
};

const formatPriceWithoutWon = (value?: number | null) => {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return "-";
  }

  return value.toLocaleString("ko-KR");
};

const formatSignedCurrency = (value?: number | null) => {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return "-";
  }

  const sign = value > 0 ? "+" : value < 0 ? "-" : "";
  return `${sign}${Math.abs(value).toLocaleString("ko-KR")}원`;
};

const formatSignedPriceWithoutWon = (value?: number | null) => {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return "-";
  }

  const sign = value > 0 ? "+" : value < 0 ? "-" : "";
  return `${sign}${Math.abs(value).toLocaleString("ko-KR")}`;
};

const formatSignedRate = (value?: number | null) => {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return "-";
  }

  const sign = value > 0 ? "+" : value < 0 ? "-" : "";
  return `${sign}${Math.abs(value).toFixed(2)}%`;
};

const formatQuantity = (value?: number | null) => {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return "-";
  }

  return `${value.toLocaleString("ko-KR")}주`;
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
          <div className="text-center font-semibold">
            {formatMarketCap(marketCap)}
          </div>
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
              <h3 className="text-[18px] font-bold tracking-[-0.03em] text-[#20253A]">
                보유 중인 종목입니다
              </h3>
            </div>
            <div className="rounded-full bg-white/90 px-3 py-1 text-[12px] font-bold text-[#6A7083]">
              보유 {formatQuantity(holdingSummary.quantity)}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3">
            <div className="rounded-[18px] bg-white px-4 py-3 shadow-sm">
              <p className="text-[11px] font-medium text-[#9AA0B4]">평균단가</p>
              <p className="mt-2 whitespace-nowrap text-[15px] font-bold tracking-[-0.03em] text-[#20253A]">
                {formatPriceWithoutWon(holdingSummary.averagePrice)}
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
                className={`mt-2 whitespace-nowrap text-[15px] font-bold tracking-[-0.03em] ${profitToneClass}`}
              >
                {formatSignedPriceWithoutWon(holdingSummary.profitLoss)}
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}