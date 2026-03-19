import { useState, useEffect } from "react";
import {
  addFavorite,
  removeFavorite,
  getFavorites,
} from "@/shared/api/favorites";
import { useParams } from "react-router-dom";
import { Header } from "@/widgets/header/Header";
import { getIconStyle } from "@/widgets/header/getIconStyle";
import type { ChartType } from "@/widgets/stockChart/ChartTabs";

import StockPriceSection from "@/widgets/stockPrice/StockPriceSetion";
import ChartTabs from "@/widgets/stockChart/ChartTabs";
import StockChart from "@/widgets/stockChart/StockChart";
import StockStats from "@/widgets/stockStats/StockStats";

import AiReportSummary from "@/widgets/aiReport/AiReportSummary";
import AiReportModal from "@/widgets/aiReport/AiReportModal";

import TradeButtons from "@/features/tradeStock/TradeButtons";

const StockHomePage = () => {
  const { stockCode } = useParams<{ stockCode: string }>();
  const [reportOpen, setReportOpen] = useState(false);
  const [chartType, setChartType] = useState<ChartType>("day");
  const [isFavorite, setIsFavorite] = useState(false);
  // 관심종목 목록 불러오기 및 현재 종목 포함 여부 확인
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
  useEffect(() => {
    if (!stockCode) return;
    const fetchFavorites = async () => {
      try {
        const favorites: FavoriteStock[] = await getFavorites();
        setIsFavorite(favorites.some((fav) => fav.stockCode === stockCode));
      } catch {
        setIsFavorite(false);
      }
    };
    fetchFavorites();
  }, [stockCode]);

  return (
    <div className="w-full max-w-[360px] mx-auto bg-white min-h-screen overflow-x-hidden">
      {/* 상단바 */}
      <Header
        backgroundClass="bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/65"
        title={
          <div className="flex flex-col items-center">
            <span className="text-[17px] font-bold text-gray-900 leading-tight">
              {stockCode ? stockCode : "종목명"}
            </span>
            <span className="text-[11px] text-gray-500 font-medium">
              {stockCode ? stockCode : "종목코드"}
            </span>
          </div>
        }
        rightContent={
          <button
            className="w-10 h-10 flex items-center justify-end"
            onClick={async () => {
              if (!stockCode) return;
              try {
                if (isFavorite) {
                  await removeFavorite(stockCode);
                  setIsFavorite(false);
                  alert("관심종목에서 삭제되었습니다.");
                } else {
                  await addFavorite(stockCode);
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

      <main className="pt-14 pb-24">
        <StockPriceSection />

        <ChartTabs value={chartType} onChange={setChartType} />

        <StockChart type={chartType} />

        <AiReportSummary onOpen={() => setReportOpen(true)} />

        <StockStats />
      </main>

      <TradeButtons />

      {reportOpen && <AiReportModal onClose={() => setReportOpen(false)} />}
    </div>
  );
};

export default StockHomePage;
