import { useMemo } from "react";
import type { ChangeEvent, ReactNode } from "react";
import type { TradeMode } from "@/entities/stock/model/orderbook.mock";

interface StockOrderFormProps {
  mode: TradeMode;
  buyPrice: string;
  quantity: string;
  onBuyPriceChange: (value: string) => void;
  onQuantityChange: (value: string) => void;
}

export default function StockOrderForm({
  mode,
  buyPrice,
  quantity,
  onBuyPriceChange,
  onQuantityChange,
}: StockOrderFormProps) {
  const isBuy = mode === "buy";
  const accent = isBuy ? "#d6524a" : "#3f35e5";

  const buyPriceNumber = Number(buyPrice.replaceAll(",", "")) || 0;
  const quantityNumber = Number(quantity.replaceAll(",", "")) || 0;
  const totalAmount = useMemo(
    () => buyPriceNumber * quantityNumber,
    [buyPriceNumber, quantityNumber],
  );

  const handleNumericInput = (
    e: ChangeEvent<HTMLInputElement>,
    setter: (value: string) => void,
  ) => {
    const digitsOnly = e.target.value.replace(/[^0-9]/g, "");
    setter(digitsOnly);
  };

  return (
    <section>
      <div className="mb-2 flex items-center justify-between text-xs text-gray-500">
        <span>주문 가격</span>
        <span
          className="rounded-full px-2 py-0.5 font-semibold"
          style={{ backgroundColor: `${accent}22`, color: accent }}
        >
          지정가
        </span>
      </div>

      <div className="space-y-2">
        <FieldRow
          label="주문 가격"
          suffix="원"
          value={buyPrice}
          onChange={(e) => handleNumericInput(e, onBuyPriceChange)}
        />
        <FieldRow
          label="수량"
          suffix="주"
          value={quantity}
          onChange={(e) => handleNumericInput(e, onQuantityChange)}
        />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 text-sm font-semibold text-gray-700">
        <QuickButton>10%</QuickButton>
        <QuickButton>25%</QuickButton>
        <QuickButton>50%</QuickButton>
        <QuickButton>최대</QuickButton>
      </div>

      <div className="mt-3 rounded-2xl bg-gray-100 px-3 py-2">
        <div className="text-xs text-gray-500">주문 금액</div>
        <div className="mt-1 text-[19px] font-bold text-gray-800">
          {totalAmount.toLocaleString()}원
        </div>
      </div>

      <div className="mt-3 rounded-2xl bg-gray-100 px-3 py-2">
        <div className="text-xs text-gray-500">
          {isBuy ? "매수" : "매도"} 가능 수량
        </div>
        <div className="mt-1 text-[19px] font-bold" style={{ color: accent }}>
          10주
        </div>
        <div className="text-xs text-gray-400">= 약 500,000원</div>
      </div>
    </section>
  );
}

function FieldRow({
  label,
  suffix,
  value,
  onChange,
}: {
  label: string;
  suffix: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <div className="flex items-center rounded-xl border border-[#dde1e7] bg-white px-3 py-2 text-sm">
      <span className="text-gray-400">{label}</span>
      <input
        inputMode="numeric"
        value={value}
        onChange={onChange}
        className="ml-auto w-20 bg-transparent text-right font-semibold text-gray-800 outline-none"
      />
      <span className="ml-auto text-gray-500">{suffix}</span>
    </div>
  );
}

function QuickButton({ children }: { children: ReactNode }) {
  return <button className="h-9 rounded-full bg-gray-100">{children}</button>;
}
