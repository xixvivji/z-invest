import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/widgets/header/Header";
import { getIconStyle } from "@/widgets/header/getIconStyle";
import InvestTopTabs from "@/pages/invest/shared/InvestTopTabs";
import StockSearchModal from "@/widgets/stock-search/StockSearchModal";
import {
  formatChangeRateLabel,
  formatStockPriceLabel,
  getChangeRateTextClass,
} from "@/pages/invest/shared/stockDisplay";
import { useLiveStockPrices } from "@/pages/invest/shared/useLiveStockPrices";
import {
  addFavorite,
  getFavorites,
  removeFavorite,
  type StockFavorite,
} from "@/shared/api/favorites";

type SearchModalMode = "navigate" | "add";

const resolveStockCode = (stock: unknown) => {
  if (typeof stock === "string") {
    return stock;
  }

  if (
    typeof stock === "object" &&
    stock !== null &&
    "code" in stock &&
    typeof (stock as { code?: unknown }).code === "string"
  ) {
    return (stock as { code: string }).code;
  }

  if (
    typeof stock === "object" &&
    stock !== null &&
    "stockCode" in stock &&
    typeof (stock as { stockCode?: unknown }).stockCode === "string"
  ) {
    return (stock as { stockCode: string }).stockCode;
  }

  return undefined;
};

const FavoritesPage = () => {
  const navigate = useNavigate();
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [searchModalMode, setSearchModalMode] =
    useState<SearchModalMode>("navigate");
  const [favorites, setFavorites] = useState<StockFavorite[]>([]);
  const livePrices = useLiveStockPrices(
    favorites.map((favorite) => favorite.stockCode),
  );

  const fetchFavorites = async () => {
    try {
      const list = await getFavorites();
      setFavorites(list || []);
    } catch {
      setFavorites([]);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchFavorites();
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  const toggleFavorite = async (stockCode: string) => {
    const exists = favorites.some((favorite) => favorite.stockCode === stockCode);

    try {
      if (exists) {
        await removeFavorite(stockCode);
      } else {
        await addFavorite(stockCode);
      }

      await fetchFavorites();
    } catch {
      alert("관심종목 처리에 실패했습니다.");
    }
  };

  const openSearchModal = (mode: SearchModalMode) => {
    setSearchModalMode(mode);
    setIsSearchModalOpen(true);
  };

  return (
    <div className="min-h-[calc(100vh-74px)] bg-white">
      <Header
        title="관심종목"
        showBackButton={false}
        rightContent={
          <button
            type="button"
            onClick={() => openSearchModal("navigate")}
            className="flex h-10 w-10 items-center justify-end"
            aria-label="종목 검색"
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

        <div className="sticky top-[106px] flex justify-between border-b bg-white px-4 py-4">
          <p>총 {favorites.length}개 종목</p>
          <button
            type="button"
            className="font-bold text-primary"
            onClick={() => openSearchModal("add")}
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
                type="button"
                onClick={() => navigate(`/stock/${item.stockCode}`)}
                className="flex flex-1 items-center gap-4"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
                  {item.stockName[0]}
                </div>

                <div className="flex-1 text-left">
                  <p className="font-bold">{item.stockName}</p>
                  <p className="text-xs text-gray-500">
                    {item.sector?.trim() || "-"} | {item.market}
                  </p>
                </div>

                <div className="text-right">
                  <p>
                    {formatStockPriceLabel(
                      livePrices[item.stockCode]?.currentPrice ?? item.currentPrice,
                    )}
                  </p>
                  <p
                    className={getChangeRateTextClass(
                      livePrices[item.stockCode]?.changeDirection ??
                        item.changeDirection,
                    )}
                  >
                    {formatChangeRateLabel(
                      livePrices[item.stockCode]?.changeRate ?? item.changeRate,
                      livePrices[item.stockCode]?.changeDirection ??
                        item.changeDirection,
                    )}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => toggleFavorite(item.stockCode)}
                className="text-gray-400 hover:text-red-400"
                aria-label="관심종목 제거"
              >
                해제
              </button>
            </div>
          ))}
        </div>
      </main>

      <StockSearchModal
        open={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        onSelectStock={async (stock) => {
          const code = resolveStockCode(stock);

          if (!code) {
            return;
          }

          setIsSearchModalOpen(false);

          if (searchModalMode === "navigate") {
            navigate(`/stock/${code}`);
            return;
          }

          await toggleFavorite(code);
        }}
      />
    </div>
  );
};

export default FavoritesPage;
