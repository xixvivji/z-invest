import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getHoldings, type HoldingApiItem } from "@/shared/api/holdings";
import { Header } from "@/widgets/header/Header";
import type { ChartType } from "@/widgets/stockChart/ChartTabs";
import {
  getStockCandles,
  getStockDetail,
  getStockPrice,
  type StockCandleInterval,
  type StockCandlesResponse,
  type StockDetail,
  type StockPrice,
} from "@/shared/api/stock";
import { backfillStockMinute } from "@/shared/api/stock-batch";
import {
  addFavorite,
  getFavorites,
  removeFavorite,
  type StockFavorite,
} from "@/shared/api/favorites";
import { saveRecentViewedStock } from "@/shared/api/recent";
import { getIconStyle } from "@/widgets/header/getIconStyle";
import StockPriceSection from "@/widgets/stockPrice/StockPriceSetion";
import ChartTabs from "@/widgets/stockChart/ChartTabs";
import StockChart from "@/widgets/stockChart/StockChart";
import StockStats from "@/widgets/stockStats/StockStats";
import AiReportSummary from "@/widgets/aiReport/AiReportSummary";
import AiReportModal from "@/widgets/aiReport/AiReportModal";
import TradeButtons from "@/features/tradeStock/TradeButtons";

type FavoriteToastTone = "added" | "removed" | "error";

type FavoriteToastState = {
  message: string;
  tone: FavoriteToastTone;
};

type FavoriteToastProps = FavoriteToastState & {
  onClose: () => void;
};

function FavoriteToast({ message, tone, onClose }: FavoriteToastProps) {
  const isError = tone === "error";
  const isAdded = tone === "added";
  const iconSrc = isError
    ? "/icons/header/X.svg"
    : isAdded
      ? "/icons/header/heart-fill.svg"
      : "/icons/header/heart.svg";
  const iconToneClassName = isError ? "bg-[#D6524A]" : "bg-primary";
  const iconSurfaceClassName = isError
    ? "bg-[#FFF1F0]"
    : isAdded
      ? "bg-[#F3F1FF]"
      : "bg-[#F5F6FA]";
  const title = isError
    ? "처리에 실패했습니다"
    : isAdded
      ? "관심종목에 추가했어요"
      : "관심종목에서 제거했어요";

  return (
    <div className="fixed left-1/2 top-[calc(env(safe-area-inset-top,0px)+68px)] z-[80] w-[calc(100vw-2rem)] max-w-[320px] -translate-x-1/2">
      <div className="rounded-2xl border border-[#E5E7EF] bg-white/95 px-4 py-3 shadow-[0_14px_30px_rgba(24,39,75,0.14)] backdrop-blur">
        <div className="flex items-start gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${iconSurfaceClassName}`}
          >
            <span
              className={`h-4 w-4 ${iconToneClassName}`}
              style={getIconStyle(iconSrc)}
            />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-[14px] font-bold text-[#232638]">{title}</p>
            <p className="mt-1 text-[13px] leading-5 text-[#5F6475]">
              {message}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F4F6FB] text-[18px] text-[#8E95A8] active:opacity-70"
            aria-label="토스트 닫기"
          >
            ×
          </button>
        </div>
      </div>
    </div>
  );
}

const chartTypeToInterval = (type: ChartType): StockCandleInterval => {
  switch (type) {
    case "1min":
      return "ONE_MINUTE";
    case "5min":
      return "FIVE_MINUTE";
    case "15min":
      return "FIFTEEN_MINUTE";
    case "week":
      return "WEEKLY";
    case "month":
      return "MONTHLY";
    case "day":
    default:
      return "DAILY";
  }
};

const minuteChartTypes: ChartType[] = ["1min", "5min", "15min"];

const StockHomePage = () => {
  const { stockCode } = useParams<{ stockCode: string }>();
  const [isFavorite, setIsFavorite] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [chartType, setChartType] = useState<ChartType>("day");
  const [minuteLoading, setMinuteLoading] = useState(false);
  const [detail, setDetail] = useState<StockDetail | null>(null);
  const [candles, setCandles] = useState<StockCandlesResponse | null>(null);
  const [price, setPrice] = useState<StockPrice | null>(null);
  const [holding, setHolding] = useState<HoldingApiItem | null>(null);
  const [favoriteToast, setFavoriteToast] = useState<FavoriteToastState | null>(
    null,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isMinuteTab = minuteChartTypes.includes(chartType);

  useEffect(() => {
    if (!stockCode) {
      setIsFavorite(false);
      return;
    }

    let isMounted = true;

    getFavorites()
      .then((favorites: StockFavorite[]) => {
        if (!isMounted) return;
        setIsFavorite(
          favorites.some((favorite) => favorite.stockCode === stockCode),
        );
      })
      .catch(() => {
        if (isMounted) {
          setIsFavorite(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [stockCode]);

  useEffect(() => {
    if (!stockCode) {
      setDetail(null);
      setPrice(null);
      setHolding(null);
      setLoading(false);
      setError(null);
      return;
    }

    let isMounted = true;

    setLoading(true);
    setError(null);

    Promise.all([getStockDetail(stockCode), getStockPrice(stockCode)])
      .then(([detailData, priceData]) => {
        if (!isMounted) return;
        setDetail(detailData);
        setPrice(priceData);
      })
      .catch(() => {
        if (!isMounted) return;
        setDetail(null);
        setPrice(null);
        setError("종목 정보를 불러오지 못했습니다.");
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [stockCode]);

  useEffect(() => {
    if (!stockCode) {
      setHolding(null);
      return;
    }

    let isMounted = true;

    getHoldings()
      .then((response) => {
        if (!isMounted) return;
        setHolding(
          response.data?.find((item) => item.stockCode === stockCode) ?? null,
        );
      })
      .catch(() => {
        if (isMounted) {
          setHolding(null);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [stockCode]);

  const currentHoldingPrice = price?.currentPrice ?? holding?.currentPrice ?? 0;
  const holdingProfitLoss = holding
    ? currentHoldingPrice * holding.quantity - holding.purchaseAmount
    : 0;
  const holdingProfitRate =
    holding && holding.purchaseAmount > 0
      ? (holdingProfitLoss / holding.purchaseAmount) * 100
      : 0;

  useEffect(() => {
    if (!favoriteToast) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setFavoriteToast(null);
    }, 2600);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [favoriteToast]);

  useEffect(() => {
    if (!stockCode || detail?.code !== stockCode) return;
    saveRecentViewedStock(stockCode).catch(() => undefined);
  }, [stockCode, detail?.code]);

  useEffect(() => {
    if (!stockCode) {
      setCandles(null);
      return;
    }

    const interval = chartTypeToInterval(chartType);
    setCandles(null);

    getStockCandles(stockCode, interval, 30)
      .then((candlesData) => setCandles(candlesData))
      .catch(() => setCandles(null));
  }, [stockCode, chartType]);

  const handleBackfillMinute = async () => {
    if (!stockCode) return;

    setMinuteLoading(true);

    try {
      await backfillStockMinute(stockCode);
      const candlesData = await getStockCandles(
        stockCode,
        chartTypeToInterval(chartType),
        30,
      );
      setCandles(candlesData);
      alert("분봉 데이터가 갱신되었습니다.");
    } catch {
      alert("분봉 데이터 갱신에 실패했습니다.");
    } finally {
      setMinuteLoading(false);
    }
  };

  return (
    <div className="mx-auto min-h-screen w-full max-w-[360px] overflow-x-hidden bg-white">
      <Header
        backgroundClass="bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/65"
        title={
          loading ? (
            <span className="text-[17px] font-bold leading-tight text-gray-900">
              로딩 중...
            </span>
          ) : error ? (
            <span className="text-[15px] text-red-500">{error}</span>
          ) : detail ? (
            <div className="flex flex-col items-center">
              <span className="text-[17px] font-bold leading-tight text-gray-900">
                {detail.name}
              </span>
              <span className="text-[11px] font-medium text-gray-500">
                {detail.market} | {detail.code}
              </span>
            </div>
          ) : (
            <span className="text-[17px] font-bold leading-tight text-gray-900">
              종목 선택
            </span>
          )
        }
        rightContent={
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-end text-[22px] leading-none text-gray-800"
            onClick={async () => {
              if (!stockCode) return;

              try {
                if (isFavorite) {
                  await removeFavorite(stockCode);
                  setIsFavorite(false);
                  setFavoriteToast({
                    tone: "removed",
                    message: "관심종목에서 제거했습니다.",
                  });
                } else {
                  await addFavorite(stockCode);
                  setIsFavorite(true);
                  setFavoriteToast({
                    tone: "added",
                    message: "관심종목에 추가했습니다.",
                  });
                }
              } catch {
                setFavoriteToast({
                  tone: "error",
                  message: "관심종목 처리에 실패했습니다. 다시 시도해주세요.",
                });
              }
            }}
            aria-label={isFavorite ? "관심종목 해제" : "관심종목 추가"}
          >
            <span className={isFavorite ? "text-red-500" : undefined}>
              {isFavorite ? "♥" : "♡"}
            </span>
          </button>
        }
      />

      {favoriteToast ? (
        <FavoriteToast
          tone={favoriteToast.tone}
          message={favoriteToast.message}
          onClose={() => setFavoriteToast(null)}
        />
      ) : null}

      <main className="pb-24 pt-14">
        {loading ? (
          <div className="py-10 text-center text-gray-400">
            데이터를 불러오는 중입니다.
          </div>
        ) : error ? (
          <div className="py-10 text-center text-red-400">{error}</div>
        ) : detail ? (
          <>
            <StockPriceSection price={price ?? undefined} />
            <ChartTabs value={chartType} onChange={setChartType} />
            {isMinuteTab ? (
              <div className="mb-1 flex justify-end px-4">
                <button
                  type="button"
                  className="rounded bg-secondary px-3 py-1 text-xs font-medium text-white disabled:opacity-50"
                  onClick={handleBackfillMinute}
                  disabled={minuteLoading}
                >
                  {minuteLoading ? "분봉 갱신 중..." : "분봉 갱신"}
                </button>
              </div>
            ) : null}
            <StockChart type={chartType} candles={candles?.candles ?? []} />
            <AiReportSummary
              stockCode={detail.code}
              onOpen={() => setReportOpen(true)}
            />
            <StockStats
              marketCap={detail.marketCap}
              per={detail.per}
              pbr={detail.pbr}
              holdingSummary={
                holding
                  ? {
                      quantity: holding.quantity,
                      averagePrice: holding.averagePrice,
                      profitRate: holdingProfitRate,
                      profitLoss: holdingProfitLoss,
                    }
                  : null
              }
            />
          </>
        ) : (
          <div className="py-10 text-center text-gray-400">
            종목을 선택해 주세요.
          </div>
        )}
      </main>

      <TradeButtons
        stock={
          detail
            ? {
                code: detail.code,
                name: detail.name,
                market: detail.market,
                currentPrice: price?.currentPrice,
              }
            : undefined
        }
      />

      {reportOpen && detail ? (
        <AiReportModal
          stockCode={detail.code}
          stockName={detail.name}
          onClose={() => setReportOpen(false)}
        />
      ) : null}
    </div>
  );
};

export default StockHomePage;
