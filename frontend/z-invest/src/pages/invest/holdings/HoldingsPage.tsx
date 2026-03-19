import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/widgets/header/Header";
import { getIconStyle } from "@/widgets/header/getIconStyle";
import InvestTopTabs from "@/pages/invest/shared/InvestTopTabs";
import StockSearchModal from "@/widgets/stock-search/StockSearchModal";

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
    <div className="bg-white pb-24">
      {rows.map((item) => (
        <button
          key={`${item.symbol}-${item.name}`}
          type="button"
          onClick={() => navigate(`/stock/${item.symbol}`)}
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

const HoldingsPage = () => {
  const navigate = useNavigate();
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);

  return (
    <div className="min-h-[calc(100vh-74px)] bg-white">
      <Header
        backgroundClass="bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/65"
        title="보유종목"
        showBackButton={false}
        rightContent={
          <button
            type="button"
            onClick={() => setIsSearchModalOpen(true)}
            className="flex h-10 w-10 items-center justify-end text-gray-800 active:opacity-50"
            aria-label="검색"
          >
            <span
              className="bg-current"
              style={getIconStyle("/icons/header/search.svg")}
            />
          </button>
        }
      />

      <main className="pt-14">
        <div className="sticky top-14 z-30">
          <InvestTopTabs activeTab="holdings" />
        </div>

        <StockRows rows={holdingsStocks} />
      </main>

      <StockSearchModal
        open={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        onSelectStock={(stock) => {
          setIsSearchModalOpen(false);
          let code: string | undefined;
          if (typeof stock === "string") {
            code = stock;
          } else if (stock && typeof stock === "object" && "code" in stock) {
            code = (stock as { code: string }).code;
          }
          if (code) navigate(`/stock/${code}`);
        }}
      />
    </div>
  );
};

export default HoldingsPage;
