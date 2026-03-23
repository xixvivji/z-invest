import { useMemo } from "react";
import type { ChangeEvent, ReactNode } from "react";
import type { TradeMode } from "@/entities/stock/model/orderbook.mock";
import type { OrderType } from "@/shared/api/orders";

interface StockOrderFormProps {
  mode: TradeMode;
  orderType: OrderType;
  buyPrice: string;
  quantity: string;
  currentPrice?: number;
  orderableCash?: number;
  maxQuantity: number;
  onOrderTypeChange: (value: OrderType) => void;
  onBuyPriceChange: (value: string) => void;
  onQuantityChange: (value: string) => void;
  onQuickSelectRatio: (ratio: number) => void;
  onQuickSelectMax: () => void;
}

export default function StockOrderForm({
  mode,
  orderType,
  buyPrice,
  quantity,
  currentPrice,
  orderableCash = 0,
  maxQuantity,
  onOrderTypeChange,
  onBuyPriceChange,
  onQuantityChange,
  onQuickSelectRatio,
  onQuickSelectMax,
}: StockOrderFormProps) {
  const isBuy = mode === "buy";
  const accent = isBuy ? "#d6524a" : "#3f35e5";
  const isMarketOrder = orderType === "MARKET";

  const unitPrice =
    isMarketOrder
      ? currentPrice ?? 0
      : Number(buyPrice.replaceAll(",", "")) || 0;
  const quantityNumber = Number(quantity.replaceAll(",", "")) || 0;

  const totalAmount = useMemo(
    () => unitPrice * quantityNumber,
    [unitPrice, quantityNumber],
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
      <div className="mb-3 flex rounded-full bg-[#F3F4F8] p-1">
        <OrderTypeButton
          active={isMarketOrder}
          label="시장가"
          onClick={() => onOrderTypeChange("MARKET")}
        />
        <OrderTypeButton
          active={!isMarketOrder}
          label="지정가"
          onClick={() => onOrderTypeChange("LIMIT")}
        />
      </div>

      <div className="mb-2 flex items-center justify-between text-xs text-gray-500">
        <span>{isMarketOrder ? "예상 체결가" : "주문 가격"}</span>
        <span
          className="rounded-full px-2 py-0.5 font-semibold"
          style={{ backgroundColor: `${accent}22`, color: accent }}
        >
          {isMarketOrder ? "시장가" : "지정가"}
        </span>
      </div>

      <div className="space-y-2">
        <FieldRow
          label={isMarketOrder ? "예상 체결가" : "주문 가격"}
          suffix="원"
          value={isMarketOrder ? formatNumber(currentPrice ?? 0) : buyPrice}
          placeholder={isMarketOrder ? "현재가 기준" : "가격 입력"}
          disabled={isMarketOrder}
          onChange={(e) => handleNumericInput(e, onBuyPriceChange)}
        />
        <FieldRow
          label="수량"
          suffix="주"
          value={quantity}
          placeholder="수량 입력"
          onChange={(e) => handleNumericInput(e, onQuantityChange)}
        />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 text-sm font-semibold text-gray-700">
        <QuickButton onClick={() => onQuickSelectRatio(0.1)}>10%</QuickButton>
        <QuickButton onClick={() => onQuickSelectRatio(0.25)}>25%</QuickButton>
        <QuickButton onClick={() => onQuickSelectRatio(0.5)}>50%</QuickButton>
        <QuickButton onClick={onQuickSelectMax}>최대</QuickButton>
      </div>

      <div className="mt-3 rounded-2xl bg-gray-100 px-3 py-2">
        <div className="text-xs text-gray-500">
          {isMarketOrder ? "예상 주문 금액" : "주문 금액"}
        </div>
        <div className="mt-1 text-[19px] font-bold text-gray-800">
          {formatNumber(totalAmount)}원
        </div>
      </div>

      <div className="mt-3 rounded-2xl bg-gray-100 px-3 py-2">
        <div className="text-xs text-gray-500">
          {isBuy ? "매수 가능 수량" : "매도 가능 수량"}
        </div>
        <div className="mt-1 text-[19px] font-bold" style={{ color: accent }}>
          {formatNumber(maxQuantity)}주
        </div>
        <div className="text-xs text-gray-400">
          {isBuy
            ? `주문 가능 예수금 ${formatNumber(orderableCash)}원`
            : `보유 수량 기준 최대 ${formatNumber(maxQuantity)}주`}
        </div>
      </div>
    </section>
  );
}

function OrderTypeButton({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex-1 rounded-full px-4 py-2 text-sm font-semibold transition ${
        active ? "bg-white text-[#1F2435] shadow-sm" : "text-[#8B90A0]"
      }`}
    >
      {label}
    </button>
  );
}

function FieldRow({
  label,
  suffix,
  value,
  placeholder,
  disabled = false,
  onChange,
}: {
  label: string;
  suffix: string;
  value: string;
  placeholder?: string;
  disabled?: boolean;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <div className="flex items-center rounded-xl border border-[#dde1e7] bg-white px-3 py-2 text-sm">
      <span className="text-gray-400">{label}</span>
      <input
        inputMode="numeric"
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        onChange={onChange}
        className="ml-auto w-24 bg-transparent text-right font-semibold text-gray-800 outline-none disabled:text-gray-400"
      />
      <span className="ml-auto text-gray-500">{suffix}</span>
    </div>
  );
}

function QuickButton({
  children,
  onClick,
}: {
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="h-9 rounded-full bg-gray-100"
    >
      {children}
    </button>
  );
}

function formatNumber(value: number) {
  return Math.max(0, Math.floor(value)).toLocaleString();
}
