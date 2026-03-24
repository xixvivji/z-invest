import { useEffect, useRef, useState } from "react";
import type { OrderBookLevel } from "@/entities/stock/model/orderbook.mock";
import { addConnectCallback, removeConnectCallback, stompClient } from "@/shared/lib/stompClient";

interface StockOrderBookProps {
  stockCode?: string;
  currentPrice?: number;
  upperLimitPrice?: number;
  lowerLimitPrice?: number;
  onSelectPrice?: (price: number) => void;
  onLivePriceChange?: (price: number) => void;
}

export default function StockOrderBook({
  stockCode,
  currentPrice,
  upperLimitPrice,
  lowerLimitPrice,
  onSelectPrice,
  onLivePriceChange,
}: StockOrderBookProps) {
  const [levels, setLevels] = useState<{ asks: OrderBookLevel[]; bids: OrderBookLevel[] }>({
    asks: [],
    bids: [],
  });
  const [livePrice, setLivePrice] = useState<number | undefined>(currentPrice);

  // prop이 바뀌면 동기화 (초기 로드 시)
  useEffect(() => {
    setLivePrice(currentPrice);
  }, [currentPrice]);

  const price = livePrice ?? 0;

  const subRef = useRef<{ unsubscribe: () => void } | null>(null);
  const stockCodeRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    const apiBase = import.meta.env.VITE_API_BASE_URL || "/api";
    const token = localStorage.getItem("accessToken");
    const prevCode = stockCodeRef.current;

    if (prevCode) {
      subRef.current?.unsubscribe();
      subRef.current = null;
      const deleteHeaders: Record<string, string> = {};
      if (token) deleteHeaders["Authorization"] = `Bearer ${token}`;
      fetch(`${apiBase}/market/subscribe/${prevCode}`, { method: "DELETE", headers: deleteHeaders });
    }

    stockCodeRef.current = stockCode;

    if (!stockCode) return;

    const doSubscribe = () => {
      // STOMP 재연결 시에도 백엔드에 구독 요청 재전송 (백엔드 재시작 대비)
      const h: Record<string, string> = { "Content-Type": "application/json" };
      if (token) h["Authorization"] = `Bearer ${token}`;
      fetch(`${apiBase}/market/subscribe`, {
        method: "POST",
        headers: h,
        body: JSON.stringify({ stockCode }),
      });

      // 기존 subscription 정리 후 재구독
      subRef.current?.unsubscribe();
      subRef.current = stompClient.subscribe(`/topic/orderbook/${stockCode}`, (msg) => {
        const data = JSON.parse(msg.body) as {
          currentPrice?: number;
          asks: { price: number; qty: number }[];
          bids: { price: number; qty: number }[];
        };
        if (data.currentPrice && data.currentPrice > 0) {
          setLivePrice(data.currentPrice);
          onLivePriceChange?.(data.currentPrice);
        }
        setLevels({
          asks: data.asks.map((a) => ({ price: a.price, quantity: a.qty })),
          bids: data.bids.map((b) => ({ price: b.price, quantity: b.qty })),
        });
      });
    };

    // 재연결 대비 콜백 등록
    addConnectCallback(doSubscribe);
    // 이미 연결된 경우 즉시 실행, 아니면 onConnect에서 자동 호출됨
    if (stompClient.connected) {
      doSubscribe();
    }

    // 안전망: 연결은 됐지만 subscription이 없는 경우 복구
    const healthCheck = setInterval(() => {
      if (stompClient.connected && subRef.current === null) {
        doSubscribe();
      }
    }, 5000);

    return () => {
      clearInterval(healthCheck);
      removeConnectCallback(doSubscribe);
      subRef.current?.unsubscribe();
      subRef.current = null;
      const dh: Record<string, string> = {};
      if (token) dh["Authorization"] = `Bearer ${token}`;
      fetch(`${apiBase}/market/subscribe/${stockCode}`, { method: "DELETE", headers: dh });
    };
  }, [stockCode]);

  // 위: 매도호가(asks) — ASKP10(높은가) → ASKP1(현재가에 가장 가까운 순)
  const asksDesc = [...levels.asks].filter((a) => a.price > 0).reverse();
  // 아래: 매수호가(bids) — BIDP1(현재가에 가장 가까운 순) → BIDP10
  const bidsAsc = levels.bids.filter((b) => b.price > 0);

  // 전체 수량 중 최대값 기준으로 fill bar 퍼센트 계산
  const maxQty = Math.max(
    ...levels.asks.map((a) => a.quantity),
    ...levels.bids.map((b) => b.quantity),
    1,
  );

  return (
    <section>
      {/* 위: 매도호가 */}
      <div className="space-y-1 pb-2">
        {upperLimitPrice !== undefined && (
          <PriceCell
            key="upper-limit"
            price={upperLimitPrice}
            quantity={0}
            maxQty={maxQty}
            currentPrice={price}
            tone="ask"
            rightLabel="상한가"
            rightLabelClass="text-red-600"
            onClickPrice={onSelectPrice}
          />
        )}

        {asksDesc.map((item) => (
          <PriceCell
            key={`ask-${item.price}`}
            price={item.price}
            quantity={item.quantity}
            maxQty={maxQty}
            currentPrice={price}
            tone="ask"
            onClickPrice={onSelectPrice}
          />
        ))}
      </div>

      {/* 현재가 */}
      <div className="my-2 py-2 text-center">
        <div className="text-[18px] font-bold text-gray-900">
          {price > 0 ? price.toLocaleString() : "-"}
        </div>
      </div>

      {/* 아래: 매수호가 */}
      <div className="space-y-1">
        {bidsAsc.map((item) => (
          <PriceCell
            key={`bid-${item.price}`}
            price={item.price}
            quantity={item.quantity}
            maxQty={maxQty}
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
            maxQty={maxQty}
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
  maxQty,
  currentPrice,
  tone,
  rightLabel,
  rightLabelClass,
  onClickPrice,
}: {
  price: number;
  quantity: number;
  maxQty: number;
  currentPrice: number;
  tone: "ask" | "bid";
  rightLabel?: string;
  rightLabelClass?: string;
  onClickPrice?: (price: number) => void;
}) {
  const isAsk = tone === "ask";
  const fillPercent = maxQty > 0 ? (quantity / maxQty) * 100 : 0;
  const diffPercent = currentPrice > 0 ? ((price - currentPrice) / currentPrice) * 100 : 0;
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
        className={`absolute inset-y-0 right-0 ${isAsk ? "bg-red-100" : "bg-blue-100"}`}
        style={{ width: `${fillPercent}%` }}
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
            <span className={`text-[11px] font-semibold ${rightLabelClass ?? "text-gray-500"}`}>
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
