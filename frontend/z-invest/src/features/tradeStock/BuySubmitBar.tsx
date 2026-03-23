import type { TradeMode } from "@/entities/stock/model/orderbook.mock";

interface BuySubmitBarProps {
  mode: TradeMode;
  onClick?: () => void;
  disabled?: boolean;
  helperText?: string;
}

export default function BuySubmitBar({
  mode,
  onClick,
  disabled = false,
  helperText,
}: BuySubmitBarProps) {
  const isBuy = mode === "buy";

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={`h-14 w-full rounded-full text-xl font-bold text-white ${
          disabled
            ? "cursor-not-allowed bg-[#C7CBD6]"
            : isBuy
              ? "bg-red shadow-lg"
              : "bg-blue shadow-lg"
        }`}
      >
        {isBuy ? "매수" : "매도"}
      </button>
      {helperText ? (
        <p className="mt-2 text-center text-[12px] text-[#7B8090]">{helperText}</p>
      ) : null}
    </div>
  );
}
