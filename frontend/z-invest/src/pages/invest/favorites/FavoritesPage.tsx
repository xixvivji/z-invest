import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/widgets/header/Header";
import { getIconStyle } from "@/widgets/header/getIconStyle";
import InvestTopTabs from "@/pages/invest/shared/InvestTopTabs";
import StockSearchModal from "@/widgets/stock-search/StockSearchModal";

const favoritesStocks = [
  {
    id: "005930",
    name: "삼성전자",
    market: "코스피",
    price: "74,200원",
    change: "+1.23%",
    positive: true,
  },
  {
    id: "AAPL",
    name: "Apple",
    market: "나스닥",
    price: "$189.43",
    change: "-0.45%",
    positive: false,
  },
  {
    id: "NVDA",
    name: "NVIDIA",
    market: "나스닥",
    price: "$875.21",
    change: "+4.12%",
    positive: true,
  },
  {
    id: "TSLA",
    name: "Tesla",
    market: "나스닥",
    price: "$175.34",
    change: "-1.87%",
    positive: false,
  },
  {
    id: "035720",
    name: "카카오",
    market: "코스피",
    price: "52,100원",
    change: "+0.58%",
    positive: true,
  },
];

const FavoritesPage = () => {
  const navigate = useNavigate();
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);

  return (
    <div className="min-h-[calc(100vh-74px)] bg-white">
      <Header
        backgroundClass="bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/65"
        title="관심종목"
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
          <InvestTopTabs activeTab="watchlist" />
        </div>

        <div className="sticky top-[106px] z-20 flex items-center justify-between border-b border-slate-100 bg-white px-4 py-4">
          <p className="text-sm font-semibold text-slate-500">
            총 {favoritesStocks.length}개 종목
          </p>
          <button
            type="button"
            className="rounded-full border border-[#C9E7B9] bg-[#E7F5DB] px-2 py-1 text-sm font-semibold text-[#3F6B1E]"
          >
            + 종목 추가
          </button>
        </div>

        <div className="bg-white pb-24">
          {favoritesStocks.map((item) => (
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

export default FavoritesPage;
