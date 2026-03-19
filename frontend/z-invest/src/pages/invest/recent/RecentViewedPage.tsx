import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/widgets/header/Header";
import { getIconStyle } from "@/widgets/header/getIconStyle";
import InvestTopTabs from "@/pages/invest/shared/InvestTopTabs";
import StockSearchModal from "@/widgets/stock-search/StockSearchModal";

const recentStocks = [
  {
    id: "AAPL",
    name: "애플",
    market: "NASDAQ",
    price: "189.43 USD",
    change: "-1.24%",
    positive: false,
  },
  {
    id: "TSLA",
    name: "테슬라",
    market: "NASDAQ",
    price: "175.34 USD",
    change: "+2.15%",
    positive: true,
  },
  {
    id: "005930",
    name: "삼성전자",
    market: "KOSPI",
    price: "78,200 KRW",
    change: "+0.85%",
    positive: true,
  },
  {
    id: "NVDA",
    name: "엔비디아",
    market: "NASDAQ",
    price: "875.21 USD",
    change: "+4.12%",
    positive: true,
  },
];

const RecentViewedPage = () => {
  const navigate = useNavigate();
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);

  return (
    <div className="min-h-[calc(100vh-74px)] bg-white">
      <Header
        backgroundClass="bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/65"
        title="최근조회"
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
          <InvestTopTabs activeTab="recent" />
        </div>

        <div className="bg-white pb-24">
          {recentStocks.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(`/stock/${item.id}`)}
              className="flex w-full items-center gap-4 border-b border-slate-100 bg-white px-4 py-3 text-left"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-lg font-bold text-slate-700">
                {item.name.slice(0, 1)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-base font-bold text-slate-900">
                  {item.name}
                </p>
                <p className="text-xs font-medium text-slate-500">
                  {item.id} | {item.market}
                </p>
              </div>
              <div className="text-right">
                <p className="text-base font-bold text-slate-900">
                  {item.price}
                </p>
                <p
                  className={`text-sm font-bold ${
                    item.positive ? "text-red-500" : "text-blue-500"
                  }`}
                >
                  {item.change}
                </p>
              </div>
            </button>
          ))}
        </div>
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
export default RecentViewedPage;
