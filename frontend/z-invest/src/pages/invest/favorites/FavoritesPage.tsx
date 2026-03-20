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

import type { StockFavorite } from "@/shared/api/favorites";

const FavoritesPage = () => {
  const navigate = useNavigate();
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [favorites, setFavorites] = useState<StockFavorite[]>([]);

  // 목록 불러오기
  const fetchFavorites = async () => {
    try {
      const list = await getFavorites();
      setFavorites(list || []);
    } catch {
      setFavorites([]);
    }
  };

  useEffect(() => {
    setTimeout(() => {
      fetchFavorites();
    }, 0);
  }, []);

  // ⭐ 토글 함수 (핵심)
  const toggleFavorite = async (stockCode: string) => {
    const exists = favorites.some((f) => f.stockCode === stockCode);

    try {
      if (exists) {
        await removeFavorite(stockCode);
      } else {
        await addFavorite(stockCode);
      }
      await fetchFavorites();
    } catch {
      alert("관심종목 처리 실패");
    }
  };

  return (
    <div className="min-h-[calc(100vh-74px)] bg-white">
      <Header
        title="관심종목"
        showBackButton={false}
        rightContent={
          <button
            onClick={() => setIsSearchModalOpen(true)}
            className="flex h-10 w-10 items-center justify-end"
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

        <div className="sticky top-[106px] flex justify-between px-4 py-4 border-b">
          <p>총 {favorites.length}개 종목</p>
          <button
            className="text-primary font-bold"
            onClick={() => setIsSearchModalOpen(true)}
          >
            + 종목 추가
          </button>
        </div>

        <div className="pb-24">
          {favorites.map((item) => (
            <div
              key={item.favoriteId}
              className="flex items-center gap-4 border-b px-4 py-3"
            >
              <button
                onClick={() => navigate(`/stock/${item.stockCode}`)}
                className="flex flex-1 items-center gap-4"
              >
                <div className="h-12 w-12 bg-gray-100 rounded-full flex items-center justify-center">
                  {item.stockName[0]}
                </div>

                <div className="flex-1">
                  <p className="font-bold">{item.stockName}</p>
                  <p className="text-xs text-gray-500">
                    {item.stockCode} | {item.market}
                  </p>
                </div>

                <div className="text-right">
                  <p>{item.currentPrice?.toLocaleString()}</p>
                  <p
                    className={
                      item.changeDirection === "UP"
                        ? "text-red-500"
                        : item.changeDirection === "DOWN"
                          ? "text-blue-500"
                          : ""
                    }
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

              {/* ❗ 삭제 → toggle로 통일 */}
              <button
                onClick={() => toggleFavorite(item.stockCode)}
                className="text-gray-400 hover:text-red-400"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </main>

      <StockSearchModal
        open={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        onSelectStock={async (stock) => {
          let code: string | undefined;
          if (typeof stock === "string") {
            code = stock;
          } else if (
            typeof stock === "object" &&
            stock !== null &&
            "code" in stock &&
            typeof (stock as { code?: unknown }).code === "string"
          ) {
            code = (stock as { code: string }).code;
          } else if (
            typeof stock === "object" &&
            stock !== null &&
            "stockCode" in stock &&
            typeof (stock as { stockCode?: unknown }).stockCode === "string"
          ) {
            code = (stock as { stockCode: string }).stockCode;
          }
          if (code) {
            await toggleFavorite(code);
            setIsSearchModalOpen(false);
          }
        }}
      />
    </div>
  );
};

export default FavoritesPage;
