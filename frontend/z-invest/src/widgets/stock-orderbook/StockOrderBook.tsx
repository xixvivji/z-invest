import { useEffect, useRef, useState } from "react";
import type { OrderBookLevel } from "@/entities/stock/model/orderbook.mock";
import { stompClient } from "@/shared/lib/stompClient";

const FILL_PIXEL_PER_100_QTY = 1;

interface StockOrderBookProps {
  stockCode?: string;
  currentPrice?: number;
  upperLimitPrice?: number;
  lowerLimitPrice?: number;
  onSelectPrice?: (price: number) => void;
}

export default function StockOrderBook({ stockCode, currentPrice, upperLimitPrice, lowerLimitPrice, onSelectPrice }: StockOrderBookProps) {
  const [levels, setLevels] = useState<{ asks: OrderBookLevel[]; bids: OrderBookLevel[] }>({
    asks: [],
    bids: [],
  });

  const price = currentPrice ?? 0;

  const subRef = useRef<{ unsubscribe: () => void } | null>(null);
  const stockCodeRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    const apiBase = import.meta.env.VITE_API_BASE_URL || "/api";
    const token = localStorage.getItem("accessToken");
    const prevCode = stockCodeRef.current;

    // 이전 종목 구독 해제
    if (prevCode) {
      subRef.current?.unsubscribe();
      subRef.current = null;
      const deleteHeaders: Record<string, string> = {};
      if (token) deleteHeaders["Authorization"] = `Bearer ${token}`;
      fetch(`${apiBase}/market/subscribe/${prevCode}`, { method: "DELETE", headers: deleteHeaders });
    }

    stockCodeRef.current = stockCode;

    if (!stockCode) return;

    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;
    fetch(`${apiBase}/market/subscribe`, {
      method: "POST",
      headers,
      body: JSON.stringify({ stockCode }),
    });

    const doSubscribe = () => {
      subRef.current = stompClient.subscribe(`/topic/orderbook/${stockCode}`, (msg) => {
        const data = JSON.parse(msg.body) as {
          asks: { price: number; qty: number }[];
          bids: { price: number; qty: number }[];
        };
        setLevels({
          asks: data.asks.map((a) => ({ price: a.price, quantity: a.qty })),
          bids: data.bids.map((b) => ({ price: b.price, quantity: b.qty })),
        });
      });
    };

    if (stompClient.connected) {
      doSubscribe();
    } else {
      stompClient.onConnect = doSubscribe;
    }

    return () => {
      subRef.current?.unsubscribe();
      subRef.current = null;
      const dh: Record<string, string> = {};
      if (token) dh["Authorization"] = `Bearer ${token}`;
      fetch(`${apiBase}/market/subscribe/${stockCode}`, { method: "DELETE", headers: dh });
    };
  }, [stockCode]);

  return (
    <section>
      <div className="space-y-1 pb-2">
        {upperLimitPrice !== undefined && (
          <PriceCell
            key="upper-limit"
            price={upperLimitPrice}
            quantity={0}
            currentPrice={price}
            tone="ask"
            rightLabel="상한가"
            rightLabelClass="text-red-600"
            onClickPrice={onSelectPrice}
          />
        )}

        {levels.asks.map((item) => (
          <PriceCell
            key={`ask-${item.price}`}
            price={item.price}
            quantity={item.quantity}
            currentPrice={price}
            tone="ask"
            onClickPrice={onSelectPrice}
          />
        ))}
      </div>

      <div className="my-2 py-2 text-center text-[20px] font-bold text-[#202533]">
        {price.toLocaleString()}
      </div>

      <div className="space-y-1">
        {levels.bids.map((item) => (
          <PriceCell
            key={`bid-${item.price}`}
            price={item.price}
            quantity={item.quantity}
            currentPrice={price}
            tone="bid"
            onClickPrice={onSelectPrice}
          />
        ))}

        {lowerLimitPrice !== undefined && (
          <PriceCell
            key="lower-limit"
            price={lowerLimitPrice}
            quantity={0}
            currentPrice={price}
            tone="bid"
            rightLabel="하한가"
            rightLabelClass="text-blue-600"
            onClickPrice={onSelectPrice}
          />
        )}
      </div>
    </section>
  );
}

function PriceCell({
  price,
  quantity,
  currentPrice,
  tone,
  rightLabel,
  rightLabelClass,
  onClickPrice,
}: {
  price: number;
  quantity: number;
  currentPrice: number;
  tone: "ask" | "bid";
  rightLabel?: string;
  rightLabelClass?: string;
  onClickPrice?: (price: number) => void;
}) {
  const isAsk = tone === "ask";
  const fillWidthPx = (quantity / 100) * FILL_PIXEL_PER_100_QTY;
  const diffPercent = ((price - currentPrice) / currentPrice) * 100;
  const diffLabel = `${diffPercent > 0 ? "+" : ""}${diffPercent.toFixed(2)}%`;
  const priceToneClass =
    diffPercent > 0
      ? "text-red-600"
      : diffPercent < 0
        ? "text-blue-600"
        : "text-gray-600";

  return (
    <button
      type="button"
      onClick={() => onClickPrice?.(price)}
      className="relative w-full overflow-hidden rounded-sm px-2 py-1 text-left"
    >
      <div
        className={`absolute inset-y-0 right-0 ${isAsk ? "bg-blue-100" : "bg-red-100"}`}
        style={{ width: `${fillWidthPx}px` }}
      />

      <div className="relative flex flex-col">
        <div className="flex items-center justify-between">
          <div className="flex flex-col items-start">
            <span className={`text-xs font-semibold ${priceToneClass}`}>
              {price.toLocaleString()}
            </span>
            <span className={`text-[10px] leading-tight ${priceToneClass}`}>
              {diffLabel}
            </span>
          </div>
          {rightLabel ? (
            <span
              className={`text-[11px] font-semibold ${rightLabelClass ?? "text-gray-500"}`}
            >
              {rightLabel}
            </span>
          ) : (
            <span className="text-[11px] text-gray-500">
              {quantity.toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}
