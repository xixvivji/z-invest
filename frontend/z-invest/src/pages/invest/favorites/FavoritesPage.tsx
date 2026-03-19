import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/widgets/header/Header";
import { getIconStyle } from "@/widgets/header/getIconStyle";
import InvestTopTabs from "@/pages/invest/shared/InvestTopTabs";
import StockSearchModal from "@/widgets/stock-search/StockSearchModal";
import {
  getFavorites,
  addFavorite,
  removeFavorite,
} from "@/shared/api/favorites";

type FavoriteStock = {
  favoriteId: number;
  stockCode: string;
  stockName: string;
  market: string;
  currentPrice: number;
  changePrice: number;
  changeRate: number;
  changeDirection: string;
};

const FavoritesPage = () => {
  const navigate = useNavigate();
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [favorites, setFavorites] = useState<FavoriteStock[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 관심종목 목록 불러오기
  const fetchFavorites = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getFavorites();
      setFavorites(res.data || []);
    } catch {
      setError("관심종목을 불러오지 못했습니다.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, []);

  // 관심종목 삭제
  const handleRemove = async (stockCode: string) => {
    await removeFavorite(stockCode);
    fetchFavorites();
  };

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
            총 {favorites.length}개 종목
          </p>
          <button
            type="button"
            className="rounded-full border border-[#C9E7B9] bg-[#E7F5DB] px-2 py-1 text-sm font-semibold text-[#3F6B1E]"
            onClick={() => setIsSearchModalOpen(true)}
          >
            + 종목 추가
          </button>
        </div>

        <div className="bg-white pb-24">
<<<<<<< HEAD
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
=======
          {loading ? (
            <div className="py-16 text-center text-slate-400">
              불러오는 중...
            </div>
          ) : error ? (
            <div className="py-16 text-center text-red-400">{error}</div>
          ) : favorites.length === 0 ? (
            <div className="py-16 text-center text-slate-400">
              관심종목이 없습니다.
            </div>
          ) : (
            favorites.map((item) => (
              <div
                key={item.favoriteId}
                className="flex w-full items-center gap-4 border-b border-slate-100 bg-white px-4 py-3 text-left"
              >
                <button
                  type="button"
                  onClick={() => navigate(`/stock/${item.stockCode}`)}
                  className="flex min-w-0 flex-1 items-center gap-4 text-left"
>>>>>>> f99b03a83941d6ac102920ed56c0e3604cfbfa8f
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-lg font-bold text-slate-700">
                    {item.stockName.slice(0, 1)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-base font-bold text-slate-900">
                      {item.stockName}
                    </p>
                    <p className="text-xs font-medium text-slate-500">
                      {item.stockCode} | {item.market}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-base font-bold text-slate-900">
                      {item.currentPrice?.toLocaleString()}
                    </p>
                    <p
                      className={`text-sm font-bold ${
                        item.changeDirection === "UP"
                          ? "text-red-500"
                          : item.changeDirection === "DOWN"
                            ? "text-blue-500"
                            : "text-gray-500"
                      }`}
                    >
                      {(item.changeDirection === "UP"
                        ? "+"
                        : item.changeDirection === "DOWN"
                          ? "-"
                          : "") +
                        (item.changeRate * 100).toFixed(2) +
                        "%"}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  className="ml-2 text-gray-400 hover:text-red-400"
                  aria-label="관심종목 삭제"
                  onClick={() => handleRemove(item.stockCode)}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                    className="w-6 h-6"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            ))
          )}
        </div>
      </main>

      <StockSearchModal
        open={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
<<<<<<< HEAD
        onSelectStock={(stock) => {
          setIsSearchModalOpen(false);
          let code: string | undefined;
          if (typeof stock === "string") {
            code = stock;
          } else if (stock && typeof stock === "object" && "code" in stock) {
            code = (stock as { code: string }).code;
          }
          if (code) navigate(`/stock/${code}`);
=======
        onSelectStock={async (stock) => {
          setIsSearchModalOpen(false);
          // string 또는 { code, name } 객체 모두 대응
          let code: string | undefined;
          if (typeof stock === "string") {
            code = stock;
          } else if (stock && typeof stock === "object") {
            if (
              "code" in stock &&
              typeof (stock as { code: unknown }).code === "string"
            ) {
              code = (stock as { code: string }).code;
            } else if (
              "stockCode" in stock &&
              typeof (stock as { stockCode: unknown }).stockCode === "string"
            ) {
              code = (stock as { stockCode: string }).stockCode;
            }
          }
          if (code) {
            try {
              await addFavorite(code);
              fetchFavorites();
            } catch {
              alert("관심종목 추가에 실패했습니다.");
            }
          }
>>>>>>> f99b03a83941d6ac102920ed56c0e3604cfbfa8f
        }}
      />
    </div>
  );
};

export default FavoritesPage;
