import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Header } from "@/widgets/header/Header";
import { getIconStyle } from "@/widgets/header/getIconStyle";

import type { ChartType } from "@/widgets/stockChart/ChartTabs";
import {
  getStockDetail,
  getStockCandles,
  getStockPrice,
} from "@/shared/api/stock";
import { backfillStockMinute } from "@/shared/api/stock-batch";
import type {
  StockDetail,
  StockCandlesResponse,
  StockPrice,
} from "@/shared/api/stock";
import {
  addFavorite,
  removeFavorite,
  getFavorites,
  type StockFavorite,
} from "@/shared/api/favorites";

import StockPriceSection from "@/widgets/stockPrice/StockPriceSetion";
import ChartTabs from "@/widgets/stockChart/ChartTabs";
import StockChart from "@/widgets/stockChart/StockChart";
import StockStats from "@/widgets/stockStats/StockStats";

import AiReportSummary from "@/widgets/aiReport/AiReportSummary";
import AiReportModal from "@/widgets/aiReport/AiReportModal";

import TradeButtons from "@/features/tradeStock/TradeButtons";

const StockHomePage = () => {
  const { stockCode } = useParams<{ stockCode: string }>();
  const [isFavorite, setIsFavorite] = useState(false);
  // 관심종목 상태 동기화
  useEffect(() => {
    if (!stockCode) return;
    getFavorites().then((list: StockFavorite[]) => {
      setIsFavorite(list.some((item) => item.stockCode === stockCode));
    });
  }, [stockCode]);
  const [reportOpen, setReportOpen] = useState(false);
  const [chartType, setChartType] = useState<ChartType>("day");
  const [minuteLoading, setMinuteLoading] = useState(false);
  const [detail, setDetail] = useState<StockDetail | null>(null);
  const [candles, setCandles] = useState<StockCandlesResponse | null>(null);
  const [price, setPrice] = useState<StockPrice | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 차트 interval 매핑
  // getStockCandles의 interval 타입에 맞게 매핑
  const chartTypeToInterval = (type: ChartType): "DAILY" | "MINUTE" => {
    switch (type) {
      case "day":
        return "DAILY";
      default:
        return "MINUTE";
    }
  };

  // 분봉 탭 여부
  const isMinuteTab = ["1min", "5min", "15min"].includes(chartType);

  // 분봉 백필 핸들러
  const handleBackfillMinute = async () => {
    if (!stockCode) return;
    setMinuteLoading(true);
    try {
      await backfillStockMinute(stockCode);
      // 백필 후 차트 데이터 새로고침
      const candlesData = await getStockCandles(stockCode, "MINUTE", 30);
      setCandles(candlesData);
      alert("분봉 데이터가 갱신되었습니다.");
    } catch {
      alert("분봉 백필에 실패했습니다.");
    } finally {
      setMinuteLoading(false);
    }
  };

  // 상세정보, 현재가는 종목코드 변경 시마다
  useEffect(() => {
    if (!stockCode) return;
    Promise.resolve().then(() => setLoading(true));
    Promise.resolve().then(() => setError(null));
    Promise.all([getStockDetail(stockCode), getStockPrice(stockCode)])
      .then(([detailData, priceData]) => {
        setDetail(detailData);
        setPrice(priceData);
      })
      .catch(() => setError("종목 정보를 불러오지 못했습니다."))
      .finally(() => setLoading(false));
  }, [stockCode]);

  useEffect(() => {
    if (!stockCode) return;
    // 차트 interval은 타입에 따라 매핑
    const interval = chartTypeToInterval(chartType);
    getStockCandles(stockCode, interval, 30)
      .then((candlesData) => setCandles(candlesData))
      .catch(() => setCandles(null));
  }, [stockCode, chartType]);

  return (
    <div className="w-full max-w-[360px] mx-auto bg-white min-h-screen overflow-x-hidden">
      {/* 상단바 */}
      <Header
        backgroundClass="bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/65"
        title={
          loading ? (
            <span className="text-[17px] font-bold text-gray-900 leading-tight">
              로딩중...
            </span>
          ) : error ? (
            <span className="text-[15px] text-red-500">{error}</span>
          ) : detail ? (
            <div className="flex flex-col items-center">
              <span className="text-[17px] font-bold text-gray-900 leading-tight">
                {detail.name}
              </span>
              <span className="text-[11px] text-gray-500 font-medium">
                {detail.market} · {detail.code}
              </span>
            </div>
          ) : (
            <span className="text-[17px] font-bold text-gray-900 leading-tight">
              종목 선택
            </span>
          )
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
        {/* 상세 정보가 있을 때만 하위 컴포넌트 렌더 */}
        {loading ? (
          <div className="text-center py-10 text-gray-400">불러오는 중...</div>
        ) : error ? (
          <div className="text-center py-10 text-red-400">{error}</div>
        ) : detail ? (
          <>
            <StockPriceSection price={price ?? undefined} />
            <ChartTabs value={chartType} onChange={setChartType} />
            {isMinuteTab && (
              <div className="flex justify-end px-4 mb-1">
                <button
                  className="px-3 py-1 rounded bg-secondary text-white text-xs font-medium disabled:opacity-50"
                  onClick={handleBackfillMinute}
                  disabled={minuteLoading}
                >
                  {minuteLoading ? "분봉 백필 중..." : "분봉 백필"}
                </button>
              </div>
            )}
            <StockChart type={chartType} candles={candles?.candles ?? []} />
            <AiReportSummary onOpen={() => setReportOpen(true)} />
            <StockStats />
          </>
        ) : (
          <div className="text-center py-10 text-gray-400">
            종목을 선택해 주세요.
          </div>
        )}
      </main>

      <TradeButtons />

      {reportOpen && <AiReportModal onClose={() => setReportOpen(false)} />}
    </div>
  );
};

export default StockHomePage;
