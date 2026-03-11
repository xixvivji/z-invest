type StockPriceSectionProps = {
  className?: string;
};

export default function StockPriceSection({
  className = "",
}: StockPriceSectionProps) {
  return (
    <section className={`pt-4 pb-2 text-center ${className}`.trim()}>
      <div className="text-[36px] font-bold text-gray-900">193,600원</div>

      <div className="flex justify-center items-center gap-2 mt-2">
        <span className="text-primary text-sm font-semibold">▼ -10.58%</span>

        <span className="text-primary text-sm">(22,900원)</span>

        <span className="text-gray-400 text-sm">전일 대비</span>
      </div>
    </section>
  );
}
