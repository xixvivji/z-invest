import { useState } from "react";
import { useNavigate } from "react-router-dom";

type OrderStatusTab = "pending" | "filled";

type PendingOrder = {
  id: string;
  name: string;
  symbol: string;
  market: string;
  side: "buy" | "sell";
  badgeLabel: string;
  priceLabel: string;
  qty: string;
  totalLabel: string;
  orderCondition: string;
  iconLabel: string;
  iconTone: string;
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
    market: "NASDAQ",
    side: "buy",
    badgeLabel: "매수",
    priceLabel: "320,000원",
    qty: "5주",
    totalLabel: "1,600,000원",
    orderCondition: "지정가 · 미체결",
    iconLabel: "T",
    iconTone: "bg-[#EFF0F2] text-[#8B8E98]",
  },
  {
    id: "p2",
    name: "애플",
    symbol: "AAPL",
    market: "NASDAQ",
    side: "sell",
    badgeLabel: "매도",
    priceLabel: "245,500원",
    qty: "10주",
    totalLabel: "2,455,000원",
    orderCondition: "시장가 · 미체결",
    iconLabel: "A",
    iconTone: "bg-[#D7DBD7] text-[#F8FAF8]",
  },
];

const filledToday: FilledOrder[] = [
  {
    id: "t1",
    name: "삼성전자",
    side: "buy",
    statusLabel: "체결완료",
    time: "14:25",
    priceLabel: "75,400원",
  },
  {
    id: "t2",
    name: "SK하이닉스",
    side: "buy",
    statusLabel: "체결완료",
    time: "13:10",
    priceLabel: "182,300원",
  },
  {
    id: "t3",
    name: "NAVER",
    side: "sell",
    statusLabel: "체결완료",
    time: "10:45",
    priceLabel: "198,000원",
  },
];

const filledYesterday: FilledOrder[] = [
  {
    id: "y1",
    name: "LG에너지솔루션",
    side: "buy",
    statusLabel: "체결완료",
    time: "15:55",
    priceLabel: "385,500원",
  },
  {
    id: "y2",
    name: "카카오",
    side: "buy",
    statusLabel: "체결완료",
    time: "11:20",
    priceLabel: "48,200원",
  },
];

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function FilledRows() {
  return (
    <div className="px-4 pb-24">
      <div className="mb-5 flex gap-2 overflow-x-auto">
        <button
          type="button"
          className="flex h-9 shrink-0 items-center gap-1 rounded-full bg-[#EFF1F6] px-4 text-[13px] font-semibold text-[#2A2D40]"
        >
          전체
          <span className="text-[10px]">▼</span>
        </button>
        <button
          type="button"
          className="flex h-9 shrink-0 items-center gap-1 rounded-full bg-[#EFF1F6] px-4 text-[13px] font-semibold text-[#2A2D40]"
        >
          매수/매도
          <span className="text-[10px]">▼</span>
        </button>
        <button
          type="button"
          className="flex h-9 shrink-0 items-center gap-2 rounded-full bg-[#EFF1F6] px-4 text-[13px] font-semibold text-[#2A2D40]"
        >
          <span className="text-[12px]">⌕</span>
          종목
        </button>
      </div>

      <p className="mb-4 text-[13px] font-bold text-[#9BA1B6]">
        오늘
      </p>
      <div className="mb-10">
        {filledToday.map((item) => (
          <div
            key={item.id}
            className="flex items-start justify-between border-b border-[#EFF1F5] py-5 last:border-b-0"
          >
            <div className="min-w-0">
              <p className="text-[18px] font-extrabold tracking-[-0.03em] text-[#232638]">
                {item.name}
              </p>
              <p className="mt-1 text-[13px] leading-5 text-[#8E94A8]">
                {item.time} · {item.statusLabel}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[18px] font-extrabold tracking-[-0.03em] text-[#232638]">
                {item.priceLabel}
              </p>
              <p
                className={cx(
                  "mt-2 text-[12px] font-bold",
                  item.side === "buy" ? "text-[#5E5AF0]" : "text-[#F26E63]",
                )}
              >
                {item.side === "buy" ? "매수" : "매도"}
              </p>
            </div>
          </div>
        ))}
      </div>

      <p className="mb-4 text-[13px] font-bold text-[#9BA1B6]">
        어제 (2024.05.21)
      </p>
      <div>
        {filledYesterday.map((item) => (
          <div
            key={item.id}
            className="flex items-start justify-between border-b border-[#EFF1F5] py-5 last:border-b-0"
          >
            <div className="min-w-0">
              <p className="text-[18px] font-extrabold tracking-[-0.03em] text-[#232638]">
                {item.name}
              </p>
              <p className="mt-1 text-[13px] leading-5 text-[#8E94A8]">
                {item.time} · {item.statusLabel}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[18px] font-extrabold tracking-[-0.03em] text-[#232638]">
                {item.priceLabel}
              </p>
              <p
                className={cx(
                  "mt-2 text-[12px] font-bold",
                  item.side === "buy" ? "text-[#5E5AF0]" : "text-[#F26E63]",
                )}
              >
                {item.side === "buy" ? "매수" : "매도"}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PendingRows() {
  return (
    <div className="space-y-4 px-3 pb-24">
      {pendingOrders.map((order) => (
        <article
          key={order.id}
          className="rounded-[18px] border border-[#E8E9F0] bg-white px-4 py-4 shadow-[0_4px_12px_rgba(33,37,52,0.04)]"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div
                className={cx(
                  "flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold",
                  order.iconTone,
                )}
              >
                {order.iconLabel}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-[16px] font-extrabold tracking-[-0.03em] text-[#252838]">
                    {order.name}
                  </h3>
                  <span
                    className={cx(
                      "rounded-md px-1.5 py-0.5 text-[10px] font-bold",
                      order.side === "buy"
                        ? "bg-[#FFE5E4] text-[#F28379]"
                        : "bg-[#E8EEFF] text-[#6E88E5]",
                    )}
                  >
                    {order.badgeLabel}
                  </span>
                </div>
                <p className="mt-1 text-[12px] font-semibold tracking-[0.08em] text-[#A0A6BA]">
                  {order.symbol} · {order.market}
                </p>
              </div>
            </div>

            <div className="text-right">
              <p className="text-[16px] font-extrabold tracking-[-0.03em] text-[#232638]">
                {order.priceLabel}
              </p>
              <p className="mt-1 text-[12px] font-semibold text-[#9AA0B4]">
                {order.qty}
              </p>
            </div>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-4">
            <div>
              <p className="text-[11px] font-semibold text-[#A0A6BA]">
                주문 조건
              </p>
              <p className="mt-1 text-[14px] font-bold text-[#2A2D40]">
                {order.orderCondition}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] font-semibold text-[#A0A6BA]">
                총 주문금액
              </p>
              <p className="mt-1 text-[14px] font-extrabold text-[#2A2D40]">
                {order.totalLabel}
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              className="flex h-11 items-center justify-center rounded-xl bg-[#F1F2F6] text-[14px] font-bold text-[#2A2D40]"
            >
              수정
            </button>
            <button
              type="button"
              className="flex h-11 items-center justify-center rounded-xl border border-[#E0E3EB] bg-white text-[14px] font-bold text-[#8D93A6]"
            >
              취소
            </button>
          </div>
        </article>
      ))}

      <div className="rounded-[16px] border border-[#DFE2F0] bg-[#F5F6FC] px-4 py-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#7C76E8] text-[12px] font-bold text-[#7C76E8]">
            i
          </div>
          <p className="text-[12px] leading-6 text-[#656B7D]">
            미체결 주문은 시장 상황에 따라 체결되지 않을 수 있습니다. 해외
            주식 주문은 현지 거래소 운영 시간에 따라 지연될 수 있습니다.
          </p>
        </div>
      </div>
    </div>
  );
}

const OrdersPage = () => {
  const navigate = useNavigate();
  const [activeStatus, setActiveStatus] = useState<OrderStatusTab>("pending");

  return (
    <div className="min-h-[calc(100vh-74px)] bg-white">
      <header className="sticky top-0 z-20 border-b border-[#E5E7EF] bg-white">
        <div className="flex items-center justify-between px-4 pb-2 pt-4">
          <button
            type="button"
            onClick={() => navigate("/invest/holdings")}
            className="flex h-10 w-10 items-center justify-center rounded-full"
            aria-label="뒤로가기"
          >
            <img
              src="/icons/header/back.svg"
              alt=""
              className="h-5 w-5"
              aria-hidden="true"
            />
          </button>
          <h1 className="flex-1 text-center text-[18px] font-extrabold tracking-[-0.03em] text-[#232638]">
            주문내역
          </h1>
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-full"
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

        <div className="grid grid-cols-2 text-center">
          <button
            type="button"
            onClick={() => setActiveStatus("pending")}
            className={cx(
              "border-b-[3px] pb-3 pt-2 text-[15px] font-bold",
              activeStatus === "pending"
                ? "border-[#7F78E6] text-[#7F78E6]"
                : "border-transparent text-[#A2A7B7]",
            )}
          >
            미체결
          </button>
          <button
            type="button"
            onClick={() => setActiveStatus("filled")}
            className={cx(
              "border-b-[3px] pb-3 pt-2 text-[15px] font-bold",
              activeStatus === "filled"
                ? "border-[#7F78E6] text-[#7F78E6]"
                : "border-transparent text-[#A2A7B7]",
            )}
          >
            체결
          </button>
        </div>
      </header>

      <main className="pb-8 pt-3">
        <div className="px-3 pb-3">
          <h2 className="text-[17px] font-extrabold tracking-[-0.03em] text-[#232638]">
            {activeStatus === "pending" ? (
              <>
                미체결 주문 <span className="text-[#7F78E6]">2</span>
              </>
            ) : (
              <>
                체결 주문 <span className="text-[#7F78E6]">2</span>
              </>
            )}
          </h2>
        </div>

        {activeStatus === "pending" ? <PendingRows /> : <FilledRows />}
      </main>
    </div>
  );
};

export default OrdersPage;
