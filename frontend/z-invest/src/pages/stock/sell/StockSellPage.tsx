import { useState, useEffect } from "react";
import { Header } from "@/widgets/header/Header";
import { getIconStyle } from "@/widgets/header/getIconStyle";
import {
  addFavorite,
  removeFavorite,
  getFavorites,
} from "@/shared/api/favorites";

const STOCK_CODE = "005930"; // TODO: 실제 종목코드로 교체 필요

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

const StockSellPage = () => {
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        const favorites: FavoriteStock[] = await getFavorites();
        setIsFavorite(favorites.some((fav) => fav.stockCode === STOCK_CODE));
      } catch {
        setIsFavorite(false);
      }
    };
    fetchFavorites();
  }, []);

  return (
    <>
      {/* 상단바 설정 */}
      <Header
        backgroundClass="bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/65"
        title={
          <div className="flex flex-col items-center">
            <span className="text-[17px] font-bold text-gray-900 leading-tight">
              삼성전자
            </span>
            <span className="text-[11px] text-gray-500 font-medium">
              KOSPI · 005930
            </span>
          </div>
        }
        rightContent={
          <button
            className="w-10 h-10 flex items-center justify-end text-gray-800 active:opacity-50"
            onClick={async () => {
              try {
                if (isFavorite) {
                  await removeFavorite(STOCK_CODE);
                  setIsFavorite(false);
                  alert("관심종목에서 삭제되었습니다.");
                } else {
                  await addFavorite(STOCK_CODE);
                  setIsFavorite(true);
                  alert("관심종목에 추가되었습니다.");
                }
              } catch {
                alert("처리에 실패했습니다.");
              }
            }}
          >
            <span
              className="bg-current"
              style={getIconStyle(
                isFavorite
                  ? "/icons/header/heart-fill.svg"
                  : "/icons/header/heart.svg",
              )}
            />
          </button>
        }
      />

      <main className="p-4">
        <h1 className="text-xl font-bold">매도</h1>
      </main>
    </>
  );
};

export default StockSellPage;
