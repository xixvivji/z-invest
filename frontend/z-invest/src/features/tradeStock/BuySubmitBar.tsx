import type { TradeMode } from "@/entities/stock/model/orderbook.mock";

interface BuySubmitBarProps {
  mode: TradeMode;
  onClick?: () => void;
}

export default function BuySubmitBar({ mode, onClick }: BuySubmitBarProps) {
  const isBuy = mode === "buy";

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={onClick}
        className={`h-14 w-full rounded-full text-xl font-bold text-white shadow-lg ${
          isBuy ? "bg-red" : "bg-blue"
        }`}
      >
        {isBuy ? "매수" : "매도"}
      </button>
    </div>
  );
}
