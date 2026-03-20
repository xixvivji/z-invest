type StockStatsProps = {
  marketCap?: number | null;
  per?: number | null;
  pbr?: number | null;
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

export default function StockStats({ marketCap, per, pbr }: StockStatsProps) {
  return (
    <section className="mt-6 grid grid-cols-3 gap-3 px-4">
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
    </section>
  );
}
