import { useState } from "react";
import { useNavigate } from "react-router-dom";

type InvestTab = "watchlist" | "holdings" | "recent";

type StockRow = {
  name: string;
  symbol: string;
  market: string;
  priceLabel: string;
  changeLabel: string;
  positive: boolean;
};

const holdingsStocks: StockRow[] = [
  {
    name: "삼성전자",
    symbol: "005930",
    market: "코스피",
    priceLabel: "74,200원",
    changeLabel: "+1.23%",
    positive: true,
  },
  {
    name: "Apple",
    symbol: "AAPL",
    market: "나스닥",
    priceLabel: "$189.43",
    changeLabel: "-0.45%",
    positive: false,
  },
  {
    name: "NVIDIA",
    symbol: "NVDA",
    market: "나스닥",
    priceLabel: "$875.21",
    changeLabel: "+4.12%",
    positive: true,
  },
];

const watchlistStocks: StockRow[] = [
  {
    name: "삼성전자",
    symbol: "005930",
    market: "코스피",
    priceLabel: "74,200원",
    changeLabel: "+1.23%",
    positive: true,
  },
  {
    name: "Apple",
    symbol: "AAPL",
    market: "나스닥",
    priceLabel: "$189.43",
    changeLabel: "-0.45%",
    positive: false,
  },
  {
    name: "NVIDIA",
    symbol: "NVDA",
    market: "나스닥",
    priceLabel: "$875.21",
    changeLabel: "+4.12%",
    positive: true,
  },
  {
    name: "Tesla",
    symbol: "TSLA",
    market: "나스닥",
    priceLabel: "$175.34",
    changeLabel: "-1.87%",
    positive: false,
  },
  {
    name: "카카오",
    symbol: "035720",
    market: "코스피",
    priceLabel: "52,100원",
    changeLabel: "+0.58%",
    positive: true,
  },
  {
    name: "NAVER",
    symbol: "035420",
    market: "코스피",
    priceLabel: "188,400원",
    changeLabel: "-0.21%",
    positive: false,
  },
];

const recentStocks: StockRow[] = [
  {
    name: "애플",
    symbol: "AAPL",
    market: "NASDAQ",
    priceLabel: "189.43 USD",
    changeLabel: "-1.24%",
    positive: false,
  },
  {
    name: "테슬라",
    symbol: "TSLA",
    market: "NASDAQ",
    priceLabel: "175.34 USD",
    changeLabel: "+2.15%",
    positive: true,
  },
  {
    name: "삼성전자",
    symbol: "005930",
    market: "KOSPI",
    priceLabel: "78,200 KRW",
    changeLabel: "+0.85%",
    positive: true,
  },
];

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function symbolToColor(symbol: string) {
  if (symbol === "005930") return "bg-blue-100 text-blue-600";
  if (symbol === "AAPL") return "bg-slate-100 text-slate-700";
  if (symbol === "NVDA") return "bg-green-100 text-green-600";
  if (symbol === "TSLA") return "bg-red-100 text-red-600";
  return "bg-yellow-100 text-yellow-700";
}

function StockRows({ rows }: { rows: StockRow[] }) {
  const navigate = useNavigate();

  if (rows.length === 0) {
    return (
      <div className="px-4 py-16 text-center text-sm font-medium text-slate-400">
        표시할 종목이 없습니다.
      </div>
    );
  }

  return (
    <div className="bg-slate-50 pb-24">
      {rows.map((item) => (
        <button
          key={`${item.symbol}-${item.name}`}
          type="button"
          onClick={() => navigate("/stock")}
          className="flex w-full items-center gap-4 border-b border-slate-100 bg-white px-4 py-3 text-left"
        >
          <div
            className={cx(
              "flex h-12 w-12 items-center justify-center rounded-full text-lg font-bold",
              symbolToColor(item.symbol),
            )}
          >
            {item.name.slice(0, 1)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-base font-bold text-slate-900">
              {item.name}
            </p>
            <p className="text-xs font-medium text-slate-500">
              {item.symbol} | {item.market}
            </p>
          </div>
          <div className="text-right">
            <p className="text-base font-bold text-slate-900">
              {item.priceLabel}
            </p>
            <p
              className={cx(
                "text-sm font-bold",
                item.positive ? "text-red-500" : "text-blue-500",
              )}
            >
              {item.changeLabel}
            </p>
          </div>
        </button>
      ))}
    </div>
  );
}

const tabTitle: Record<InvestTab, string> = {
  watchlist: "관심종목",
  holdings: "보유종목",
  recent: "최근조회",
};

const HoldingsPage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<InvestTab>("holdings");

  const rows =
    activeTab === "watchlist"
      ? watchlistStocks
      : activeTab === "recent"
        ? recentStocks
        : holdingsStocks;

  return (
    <div className="min-h-[calc(100vh-74px)] bg-white">
      <header className="sticky top-0 z-20 bg-white px-4 pb-2 pt-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold leading-tight text-slate-900">
            {tabTitle[activeTab]}
          </h2>
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-900"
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
      </header>

      <div className="bg-white">
        <div className="hide-scrollbar flex gap-6 overflow-x-auto border-b border-slate-100 px-4">
          <button
            type="button"
            onClick={() => setActiveTab("watchlist")}
            className={cx(
              "whitespace-nowrap border-b-[3px] pb-3 pt-4 text-sm font-bold",
              activeTab === "watchlist"
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-slate-400",
            )}
          >
            관심종목
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("holdings")}
            className={cx(
              "whitespace-nowrap border-b-[3px] pb-3 pt-4 text-sm font-bold",
              activeTab === "holdings"
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-slate-400",
            )}
          >
            보유종목
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("recent")}
            className={cx(
              "whitespace-nowrap border-b-[3px] pb-3 pt-4 text-sm font-bold",
              activeTab === "recent"
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-slate-400",
            )}
          >
            최근조회
          </button>
          <button
            type="button"
            onClick={() => navigate("/invest/orders")}
            className="whitespace-nowrap border-b-[3px] border-transparent pb-3 pt-4 text-sm font-bold text-slate-400"
          >
            주문내역
          </button>
        </div>

        {activeTab === "watchlist" ? (
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4">
            <p className="text-sm font-semibold text-slate-500">
              총 {watchlistStocks.length}개 종목
            </p>
            <button
              type="button"
              className="rounded-full border border-[#C9E7B9] bg-[#E7F5DB] px-4 py-2 text-sm font-semibold text-[#3F6B1E]"
            >
              + 종목 추가
            </button>
          </div>
        ) : null}
      </div>

      <StockRows rows={rows} />
    </div>
  );
};

export default HoldingsPage;
