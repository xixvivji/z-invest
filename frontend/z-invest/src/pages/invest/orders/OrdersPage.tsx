import { useState } from "react";
import { useNavigate } from "react-router-dom";

type OrderStatusTab = "pending" | "filled";

type PendingOrder = {
  id: string;
  name: string;
  symbol: string;
  side: "buy" | "sell";
  priceLabel: string;
  qty: string;
  totalLabel: string;
  orderedAt: string;
  orderType: string;
};

type FilledOrder = {
  id: string;
  name: string;
  side: "buy" | "sell";
  statusLabel: string;
  time: string;
  priceLabel: string;
};

const pendingOrders: PendingOrder[] = [
  {
    id: "p1",
    name: "테슬라",
    symbol: "TSLA",
    side: "buy",
    priceLabel: "$175.00",
    qty: "10주",
    totalLabel: "$1,750.00",
    orderedAt: "2024.05.20 22:31",
    orderType: "지정가",
  },
  {
    id: "p2",
    name: "애플",
    symbol: "AAPL",
    side: "sell",
    priceLabel: "시장가",
    qty: "5주",
    totalLabel: "약 $950.00",
    orderedAt: "2024.05.20 22:45",
    orderType: "시장가",
  },
];

const filledToday: FilledOrder[] = [
  {
    id: "t1",
    name: "삼성전자",
    side: "buy",
    statusLabel: "체결완료",
    time: "14:20",
    priceLabel: "78,500원",
  },
  {
    id: "t2",
    name: "SK하이닉스",
    side: "sell",
    statusLabel: "체결완료",
    time: "10:45",
    priceLabel: "182,300원",
  },
];

const filledYesterday: FilledOrder[] = [
  {
    id: "y1",
    name: "NAVER",
    side: "buy",
    statusLabel: "체결완료",
    time: "15:55",
    priceLabel: "194,000원",
  },
];

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function FilledRows() {
  return (
    <div className="px-4 pb-24">
      <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
        오늘
      </p>
      <div className="mb-8 space-y-4">
        {filledToday.map((item) => (
          <div key={item.id} className="flex items-center justify-between p-1">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-500">
                <span className="text-lg font-bold">
                  {item.side === "buy" ? "↗" : "↘"}
                </span>
              </div>
              <div>
                <p className="font-bold text-slate-900">{item.name}</p>
                <p className="text-xs text-slate-400">
                  {item.time} • {item.statusLabel}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p
                className={cx(
                  "text-sm font-bold",
                  item.side === "buy" ? "text-rose-500" : "text-blue-500",
                )}
              >
                {item.side === "buy" ? "매수" : "매도"}
              </p>
              <p className="font-bold text-slate-900">{item.priceLabel}</p>
            </div>
          </div>
        ))}
      </div>

      <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
        어제
      </p>
      <div className="space-y-4">
        {filledYesterday.map((item) => (
          <div key={item.id} className="flex items-center justify-between p-1">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-500">
                <span className="text-lg font-bold">
                  {item.side === "buy" ? "↗" : "↘"}
                </span>
              </div>
              <div>
                <p className="font-bold text-slate-900">{item.name}</p>
                <p className="text-xs text-slate-400">
                  {item.time} • {item.statusLabel}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p
                className={cx(
                  "text-sm font-bold",
                  item.side === "buy" ? "text-rose-500" : "text-blue-500",
                )}
              >
                {item.side === "buy" ? "매수" : "매도"}
              </p>
              <p className="font-bold text-slate-900">{item.priceLabel}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PendingRows() {
  return (
    <div className="space-y-4 px-4 pb-24">
      {pendingOrders.map((order) => (
        <div
          key={order.id}
          className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm"
        >
          <div className="mb-3 flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-500">
                <span className="text-lg font-bold">
                  {order.side === "buy" ? "↗" : "↘"}
                </span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold">{order.name}</span>
                  <span className="text-xs font-medium text-slate-500">
                    {order.symbol}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <span
                    className={cx(
                      "rounded-full px-2 py-0.5 text-[10px] font-bold",
                      order.side === "buy"
                        ? "bg-red-100 text-red-600"
                        : "bg-blue-100 text-blue-600",
                    )}
                  >
                    {order.side === "buy" ? "매수" : "매도"}
                  </span>
                  <span className="text-sm text-slate-500">
                    {order.orderType}
                  </span>
                </div>
              </div>
            </div>
            <p className="text-xs text-slate-400">{order.orderedAt}</p>
          </div>

          <div className="grid grid-cols-2 gap-4 border-y border-slate-50 py-3">
            <div>
              <p className="text-xs text-slate-500">주문단가</p>
              <p className="font-semibold text-slate-900">{order.priceLabel}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">주문수량</p>
              <p className="font-semibold text-slate-900">{order.qty}</p>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500">
                {order.side === "buy" ? "총 주문금액" : "예상 주문금액"}
              </p>
              <p className="text-lg font-bold text-blue-600">
                {order.totalLabel}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold transition-colors hover:bg-slate-50"
              >
                취소
              </button>
              <button
                type="button"
                className="rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-md transition-colors hover:bg-blue-500"
              >
                수정
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

const OrdersPage = () => {
  const navigate = useNavigate();
  const [activeStatus, setActiveStatus] = useState<OrderStatusTab>("pending");

  return (
    <div className="min-h-[calc(100vh-74px)] bg-slate-50">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
        <div className="flex items-center justify-between p-4">
          <button
            type="button"
            onClick={() => navigate("/invest/holdings")}
            className="flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-slate-100"
            aria-label="뒤로가기"
          >
            <img
              src="/icons/header/back.svg"
              alt=""
              className="h-5 w-5"
              aria-hidden="true"
            />
          </button>
          <h1 className="flex-1 text-center text-lg font-bold text-slate-900">
            주문내역
          </h1>
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-slate-100"
            aria-label="검색"
          >
            <img
              src="/icons/header/search.svg"
              alt=""
              className="h-5 w-5"
              aria-hidden="true"
            />
          </button>
        </div>
        <div className="flex gap-8 px-4">
          <button
            type="button"
            onClick={() => setActiveStatus("pending")}
            className={cx(
              "border-b-[3px] pb-3 pt-4 font-bold",
              activeStatus === "pending"
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-slate-500",
            )}
          >
            미체결
          </button>
          <button
            type="button"
            onClick={() => setActiveStatus("filled")}
            className={cx(
              "border-b-[3px] pb-3 pt-4 font-bold",
              activeStatus === "filled"
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-slate-500",
            )}
          >
            체결
          </button>
        </div>
      </header>

      <main className="space-y-4 overflow-y-auto p-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">
            {activeStatus === "pending"
              ? `미체결 주문 ${pendingOrders.length}`
              : `체결 주문 ${filledToday.length + filledYesterday.length}`}
          </h3>
          <button
            type="button"
            className="flex items-center gap-1 text-sm font-medium text-blue-600"
          >
            <span className="text-base">↻</span>
            새로고침
          </button>
        </div>

        <div className="hide-scrollbar flex gap-2 overflow-x-auto">
          <button
            type="button"
            className="flex h-9 shrink-0 items-center gap-1 rounded-full bg-slate-100 px-4"
          >
            <span className="text-sm font-medium text-slate-700">전체</span>
            <span className="text-sm text-slate-500">▾</span>
          </button>
          <button
            type="button"
            className="flex h-9 shrink-0 items-center gap-1 rounded-full bg-slate-100 px-4"
          >
            <span className="text-sm font-medium text-slate-700">
              매수/매도
            </span>
            <span className="text-sm text-slate-500">▾</span>
          </button>
          <button
            type="button"
            className="flex h-9 shrink-0 items-center gap-1 rounded-full bg-slate-100 px-4"
          >
            <span className="text-sm font-medium text-slate-700">종목</span>
            <span className="text-sm text-slate-500">▾</span>
          </button>
        </div>

        {activeStatus === "pending" ? <PendingRows /> : <FilledRows />}
      </main>
    </div>
  );
};

export default OrdersPage;
