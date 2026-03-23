import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import type { TradeMode } from "@/entities/stock/model/orderbook.mock";
import { Header } from "@/widgets/header/Header";
import { getIconStyle } from "@/widgets/header/getIconStyle";
import {
  addFavorite,
  getFavorites,
  removeFavorite,
  type StockFavorite,
} from "@/shared/api/favorites";
import { getStockPrice, type StockPrice } from "@/shared/api/stock";
import StockPriceSection from "@/widgets/stockPrice/StockPriceSetion";
import OrderModeTabs from "@/widgets/stock-order-form/OrderModeTabs";
import StockOrderBook from "@/widgets/stock-orderbook/StockOrderBook";
import StockOrderForm from "@/widgets/stock-order-form/StockOrderForm";
import BuySubmitBar from "@/features/tradeStock/BuySubmitBar";
import AiTradeDecisionModal from "@/widgets/aiReport/AiTradeDecisionModal";

type TradeLocationState = {
  stockCode?: string;
  stockName?: string;
  market?: string;
  currentPrice?: number;
  changeAmount?: number;
  changeRate?: number;
  upperLimitPrice?: number;
  lowerLimitPrice?: number;
};

const StockBuySellPage = () => {
  const { pathname, state } = useLocation();
  const tradeState = (state ?? null) as TradeLocationState | null;
  const pathMode: TradeMode = pathname.endsWith("/sell") ? "sell" : "buy";
  const stockCode =
    typeof tradeState?.stockCode === "string" ? tradeState.stockCode : "";
  const stockName =
    typeof tradeState?.stockName === "string" && tradeState.stockName
      ? tradeState.stockName
      : "종목 선택";
  const market = typeof tradeState?.market === "string" ? tradeState.market : "";
  const initialPrice =
    typeof tradeState?.currentPrice === "number"
      ? String(tradeState.currentPrice)
      : "";

  const [mode, setMode] = useState<TradeMode>(pathMode);
  const [buyPrice, setBuyPrice] = useState(initialPrice);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isTradeReportOpen, setIsTradeReportOpen] = useState(false);
  const [stockPrice, setStockPrice] = useState<StockPrice | undefined>(undefined);
  const [mockMode, setMockMode] = useState<boolean | null>(null);

  useEffect(() => {
    const apiBase = import.meta.env.VITE_API_BASE_URL || "/api";
    fetch(`${apiBase}/market/status`)
      .then((r) => r.json())
      .then((d) => setMockMode(d.mockMode))
      .catch(() => {});
  }, []);

  const toggleMockMode = async () => {
    const apiBase = import.meta.env.VITE_API_BASE_URL || "/api";
    const token = localStorage.getItem("accessToken");
    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;
    const res = await fetch(`${apiBase}/market/mock-mode/toggle`, { method: "POST", headers });
    const data = await res.json();
    setMockMode(data.mockMode);
  };

  useEffect(() => {
    setMode(pathMode);
  }, [pathMode]);

  useEffect(() => {
    setBuyPrice(initialPrice);
  }, [initialPrice]);

  useEffect(() => {
    if (!stockCode) {
      setStockPrice(undefined);
      return;
    }

    let isMounted = true;

    const fetchPrice = () => {
      getStockPrice(stockCode)
        .then((data) => { if (isMounted) setStockPrice(data); })
        .catch(() => {});
    };

    fetchPrice();
    const intervalId = setInterval(fetchPrice, 5000);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, [stockCode]);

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

  const handleFavoriteClick = async () => {
    if (!stockCode) return;

    try {
      if (isFavorite) {
        await removeFavorite(stockCode);
        setIsFavorite(false);
        alert("관심종목에서 제거했습니다.");
      } else {
        await addFavorite(stockCode);
        setIsFavorite(true);
        alert("관심종목에 추가했습니다.");
      }
    } catch {
      alert("처리에 실패했습니다.");
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Header
        backgroundClass="bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/65"
        title={
          <div className="flex flex-col items-center">
            <span className="text-[17px] font-bold leading-tight text-gray-900">
              {stockName}
            </span>
            {stockCode ? (
              <span className="text-[11px] font-medium text-gray-500">
                {[market, stockCode].filter(Boolean).join(" | ")}
              </span>
            ) : null}
          </div>
        }
        rightContent={
          <button
            type="button"
            onClick={handleFavoriteClick}
            disabled={!stockCode}
            className="flex h-10 w-10 items-center justify-end text-gray-800 active:opacity-50 disabled:opacity-40"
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

      <main className="mx-auto flex h-screen w-full max-w-[360px] flex-col overflow-hidden bg-white pt-14">
        <section className="shrink-0">
          <StockPriceSection price={stockPrice} />
          <OrderModeTabs mode={mode} onChange={setMode} />
        </section>

        <section
          className="flex min-h-0 flex-1 border-t-4"
          style={{ borderTopColor: mode === "buy" ? "#d6524a" : "#3f35e5" }}
        >
          <div className="w-[150px] shrink-0 overflow-y-auto border-r border-[#e4e6ec] px-2 py-2">
            <StockOrderBook
              stockCode={stockCode || undefined}
              currentPrice={stockPrice?.currentPrice ?? tradeState?.currentPrice}
              upperLimitPrice={tradeState?.upperLimitPrice}
              lowerLimitPrice={tradeState?.lowerLimitPrice}
              onSelectPrice={(selectedPrice) => setBuyPrice(String(selectedPrice))}
            />
          </div>

          <div className="flex min-h-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 overflow-hidden px-3 py-2">
              <StockOrderForm
                mode={mode}
                buyPrice={buyPrice}
                onBuyPriceChange={setBuyPrice}
              />
            </div>
            <div className="shrink-0 px-3 pb-4 pt-2">
              <BuySubmitBar
                mode={mode}
                onClick={() => setIsTradeReportOpen(true)}
              />
            </div>
          </div>
        </section>
      </main>

      {isTradeReportOpen ? (
        <AiTradeDecisionModal
          mode={mode}
          onClose={() => setIsTradeReportOpen(false)}
        />
      ) : null}

      {/* 임시 개발용: mock 모드 토글 */}
      <div className="fixed bottom-4 right-4 z-50">
        <button
          type="button"
          onClick={toggleMockMode}
          className="rounded bg-gray-800 px-3 py-1.5 text-xs text-white opacity-70 hover:opacity-100"
        >
          {mockMode === null ? "[DEV] mock 토글" : `[DEV] mock: ${mockMode ? "ON" : "OFF"}`}
        </button>
      </div>
    </div>
  );
};

export default StockBuySellPage;
