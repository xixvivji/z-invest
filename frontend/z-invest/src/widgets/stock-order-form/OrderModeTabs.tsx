import type { TradeMode } from "@/entities/stock/model/orderbook.mock";

interface OrderModeTabsProps {
  mode: TradeMode;
  onChange: (mode: TradeMode) => void;
}

export default function OrderModeTabs({ mode, onChange }: OrderModeTabsProps) {
  const isBuy = mode === "buy";

  return (
    <div className="mb-1 mt-0 flex items-center justify-center gap-2 text-sm">
      <button
        type="button"
        onClick={() => onChange("buy")}
        className={`h-8 w-[86px] rounded-md font-semibold transition ${
          isBuy ? "bg-red text-white shadow" : "text-gray-500"
        }`}
      >
        매수
      </button>
      <button
        type="button"
        onClick={() => onChange("sell")}
        className={`h-8 w-[86px] rounded-md font-semibold transition ${
          !isBuy ? "bg-blue text-white shadow" : "text-gray-500"
        }`}
      >
        매도
      </button>
    </div>
  );
}
