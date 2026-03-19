import type { StockPrice } from "@/shared/api/stock";

type StockPriceSectionProps = {
  className?: string;
  price?: StockPrice;
};

export default function StockPriceSection({
  className = "",
  price,
}: StockPriceSectionProps) {
  // 가격 데이터가 없으면 기본값 표시
  if (!price) {
    return (
      <section className={`pt-4 pb-2 text-center ${className}`.trim()}>
        <div className="text-[36px] font-bold text-gray-900">-</div>
        <div className="flex justify-center items-center gap-2 mt-2">
          <span className="text-gray-400 text-sm">전일 대비</span>
        </div>
      </section>
    );
  }

  const { currentPrice, changeRate, changePrice, changeDirection } = price;
  const isUp = changeDirection === "UP";
  const isDown = changeDirection === "DOWN";
  const color = isUp
    ? "text-red-500"
    : isDown
      ? "text-blue-500"
      : "text-gray-500";
  const arrow = isUp ? "▲" : isDown ? "▼" : "-";

  return (
    <section className={`pt-4 pb-2 text-center ${className}`.trim()}>
      <div className="text-[36px] font-bold text-gray-900">
        {currentPrice.toLocaleString()}원
      </div>
      <div className="flex justify-center items-center gap-2 mt-2">
        <span className={`${color} text-sm font-semibold`}>
          {arrow} {changeRate.toFixed(2)}%
        </span>
        <span className={`${color} text-sm`}>
          ({changePrice.toLocaleString()}원)
        </span>
        <span className="text-gray-400 text-sm">전일 대비</span>
      </div>
    </section>
  );
}
