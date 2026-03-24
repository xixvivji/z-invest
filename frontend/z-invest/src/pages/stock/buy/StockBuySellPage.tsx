import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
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
import {
  createOrder,
  previewOrder,
  type OrderSide,
  type OrderType,
} from "@/shared/api/orders";
import {
  createTradeAiReport,
  type TradeAiReportResponse,
} from "@/shared/api/ai-report";
import { getHoldings, type HoldingApiItem } from "@/shared/api/holdings";
import { getInvestmentAccount } from "@/shared/api/invest-account";
import StockPriceSection from "@/widgets/stockPrice/StockPriceSetion";
import OrderModeTabs from "@/widgets/stock-order-form/OrderModeTabs";
import StockOrderBook from "@/widgets/stock-orderbook/StockOrderBook";
import StockOrderForm from "@/widgets/stock-order-form/StockOrderForm";
import BuySubmitBar from "@/features/tradeStock/BuySubmitBar";
import AiTradeDecisionModal from "@/widgets/aiReport/AiTradeDecisionModal";
import {
  getKoreanStockTradingWindowMessage,
  getNextKoreanTradingWindowLabel,
  isKoreanStockTradingTime,
} from "@/shared/lib/market/tradingWindow";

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
  const navigate = useNavigate();
  const { pathname, state } = useLocation();
  const tradeState = (state ?? null) as TradeLocationState | null;
  const pathMode: TradeMode = pathname.endsWith("/sell") ? "sell" : "buy";
  const stockCode =
    typeof tradeState?.stockCode === "string" ? tradeState.stockCode : "";
  const stockName =
    typeof tradeState?.stockName === "string" && tradeState.stockName
      ? tradeState.stockName
      : "종목 정보";
  const market = typeof tradeState?.market === "string" ? tradeState.market : "";
  const currentPrice = tradeState?.currentPrice ?? 0;
  const initialPrice =
    typeof tradeState?.currentPrice === "number"
      ? String(tradeState.currentPrice)
      : "";

  const [mode, setMode] = useState<TradeMode>(pathMode);
  const [orderType, setOrderType] = useState<OrderType>("LIMIT");
  const [buyPrice, setBuyPrice] = useState(initialPrice);
  const [quantity, setQuantity] = useState("1");
  const [isFavorite, setIsFavorite] = useState(false);
  const [isTradeReportOpen, setIsTradeReportOpen] = useState(false);
  const [tradeReport, setTradeReport] = useState<TradeAiReportResponse | null>(null);
  const [tradeReportLoading, setTradeReportLoading] = useState(false);
  const [tradeReportError, setTradeReportError] = useState<string | null>(null);
  const [stockPrice, setStockPrice] = useState<StockPrice | undefined>(undefined);
  const [mockMode, setMockMode] = useState<boolean | null>(null);
  const [tradingAvailable, setTradingAvailable] = useState(
    isKoreanStockTradingTime(),
  );
  const [tradingWindowMessage, setTradingWindowMessage] = useState(
    getKoreanStockTradingWindowMessage(),
  );

  useEffect(() => {
    const apiBase = import.meta.env.VITE_API_BASE_URL || "/api";
    fetch(`${apiBase}/market/status`)
      .then((r) => r.json())
      .then((d) => {
        setMockMode(d.mockMode);
        if (typeof d.tradingAvailable === "boolean") {
          setTradingAvailable(d.tradingAvailable);
        }
        if (typeof d.tradingWindowMessage === "string") {
          setTradingWindowMessage(d.tradingWindowMessage);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const syncTradingWindow = () => {
      setTradingAvailable(isKoreanStockTradingTime());
      setTradingWindowMessage(getKoreanStockTradingWindowMessage());
    };

    syncTradingWindow();
    const intervalId = window.setInterval(syncTradingWindow, 60_000);
    return () => window.clearInterval(intervalId);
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

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderableCash, setOrderableCash] = useState(0);
  const [holdingQuantity, setHoldingQuantity] = useState(0);
  const [holdingEvaluationAmount, setHoldingEvaluationAmount] = useState(0);
  const [totalAssetAmount, setTotalAssetAmount] = useState(0);

  useEffect(() => {
    setMode(pathMode);
  }, [pathMode]);

  useEffect(() => {
    setBuyPrice(initialPrice);
    setOrderType("LIMIT");
  }, [initialPrice, stockCode]);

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

  useEffect(() => {
    let isMounted = true;

    const loadOrderBase = async () => {
      const [accountResult, holdingsResult] = await Promise.allSettled([
        getInvestmentAccount(),
        getHoldings(),
      ]);

      if (!isMounted) return;

      let cashBalance = 0;
      if (accountResult.status === "fulfilled") {
        cashBalance = accountResult.value.data?.cashBalance ?? 0;
        setOrderableCash(cashBalance);
      } else {
        setOrderableCash(0);
      }

      if (holdingsResult.status === "fulfilled") {
        const holdings = (holdingsResult.value.data ?? []) as HoldingApiItem[];
        const matched = holdings.find((item) => item.stockCode === stockCode);
        const totalHoldingValue = holdings.reduce(
          (sum, item) => sum + item.evaluationAmount,
          0,
        );
        setHoldingQuantity(matched?.quantity ?? 0);
        setHoldingEvaluationAmount(matched?.evaluationAmount ?? 0);
        setTotalAssetAmount(cashBalance + totalHoldingValue);
      } else {
        setHoldingQuantity(0);
        setHoldingEvaluationAmount(0);
        setTotalAssetAmount(cashBalance);
      }
    };

    void loadOrderBase();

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
      alert("관심종목 처리에 실패했습니다.");
    }
  };

  const effectivePrice =
    orderType === "MARKET"
      ? currentPrice
      : Number(buyPrice.replaceAll(",", "")) || 0;

  const parsedQuantity = useMemo(
    () => Number(quantity.replaceAll(",", "")) || 0,
    [quantity],
  );

  const holdingRatio = useMemo(() => {
    if (totalAssetAmount <= 0) return 0;
    return Math.min(1, Math.max(0, holdingEvaluationAmount / totalAssetAmount));
  }, [holdingEvaluationAmount, totalAssetAmount]);

  const maxBuyQuantity = useMemo(() => {
    if (!effectivePrice || effectivePrice <= 0) return 0;
    return Math.floor(orderableCash / effectivePrice);
  }, [effectivePrice, orderableCash]);

  const maxQuantity = mode === "buy" ? maxBuyQuantity : holdingQuantity;

  const canSubmit =
    Boolean(stockCode) &&
    (orderType === "MARKET" || effectivePrice > 0) &&
    parsedQuantity > 0 &&
    tradingAvailable;

  const submitHelperText = tradingAvailable
    ? undefined
    : `${tradingWindowMessage} ${getNextKoreanTradingWindowLabel()}`;

  const handleChangeMode = (nextMode: TradeMode) => {
    setMode(nextMode);
    navigate(nextMode === "buy" ? "/stock/buy" : "/stock/sell", {
      state: tradeState ?? undefined,
      replace: true,
    });
  };

  const applyQuantity = (nextQuantity: number) => {
    setQuantity(String(Math.max(0, Math.floor(nextQuantity))));
  };

  const handleQuickSelectRatio = (ratio: number) => {
    const baseQuantity = mode === "buy" ? maxBuyQuantity : holdingQuantity;
    applyQuantity(Math.floor(baseQuantity * ratio));
  };

  const handleQuickSelectMax = () => {
    applyQuantity(maxQuantity);
  };

  const loadTradeReport = async (forceRefresh = false) => {
    if (!stockCode || parsedQuantity <= 0) return;

    setTradeReportLoading(true);
    setTradeReportError(null);
    setTradeReport(null);

    try {
      const response = await createTradeAiReport({
        stockCode,
        tradeMode: mode,
        orderPrice: orderType === "MARKET" ? null : effectivePrice,
        quantity: parsedQuantity,
        holdingRatio,
        forceRefresh,
      });
      setTradeReport(response);
    } catch (error: unknown) {
      const message =
        typeof error === "object" &&
        error !== null &&
        "response" in error &&
        typeof (error as { response?: { data?: { message?: string } } }).response
          === "object"
          ? (error as { response?: { data?: { message?: string } } }).response
              ?.data?.message
          : null;

      setTradeReportError(
        message || "AI 투자 리포트를 불러오지 못했습니다. 잠시 후 다시 시도해주세요.",
      );
    } finally {
      setTradeReportLoading(false);
    }
  };

  useEffect(() => {
    if (!isTradeReportOpen) return;
    void loadTradeReport(false);
  }, [
    isTradeReportOpen,
    stockCode,
    mode,
    orderType,
    effectivePrice,
    parsedQuantity,
    holdingRatio,
  ]);

  const handleSubmitTrade = async () => {
    if (!stockCode || !canSubmit || isSubmitting) return;

    const parsedPrice = effectivePrice;
    const side: OrderSide = mode === "buy" ? "BUY" : "SELL";
    const payloadPrice = orderType === "MARKET" ? null : parsedPrice;

    setIsSubmitting(true);
    try {
      const preview = await previewOrder(stockCode, {
        side,
        orderType,
        quantity: parsedQuantity,
        price: payloadPrice,
      });

      if (!preview.orderable) {
        alert(preview.message || "주문 가능 조건을 다시 확인해주세요.");
        return;
      }

      const createdOrder = await createOrder(stockCode, {
        side,
        orderType,
        quantity: parsedQuantity,
        price: payloadPrice,
      });

      const successMessage =
        createdOrder.status === "PENDING"
          ? mode === "buy"
            ? `${parsedPrice.toLocaleString()}원에 ${parsedQuantity.toLocaleString()}주 지정가 매수 주문이 대기 접수되었습니다.`
            : `${parsedPrice.toLocaleString()}원에 ${parsedQuantity.toLocaleString()}주 지정가 매도 주문이 대기 접수되었습니다.`
          : orderType === "MARKET"
            ? mode === "buy"
              ? `${parsedQuantity.toLocaleString()}주 시장가 매수 주문이 완료되었습니다.`
              : `${parsedQuantity.toLocaleString()}주 시장가 매도 주문이 완료되었습니다.`
            : mode === "buy"
              ? `${parsedPrice.toLocaleString()}원에 ${parsedQuantity.toLocaleString()}주 매수 주문이 완료되었습니다.`
              : `${parsedPrice.toLocaleString()}원에 ${parsedQuantity.toLocaleString()}주 매도 주문이 완료되었습니다.`;

      alert(successMessage);
      setIsTradeReportOpen(false);
      navigate("/invest/orders");
    } catch (error: unknown) {
      const message =
        typeof error === "object" &&
        error !== null &&
        "response" in error &&
        typeof (error as { response?: { data?: { message?: string } } }).response
          === "object"
          ? (error as { response?: { data?: { message?: string } } }).response
              ?.data?.message
          : null;

      alert(message || "주문 처리에 실패했습니다.");
    } finally {
      setIsSubmitting(false);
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
          <OrderModeTabs mode={mode} onChange={handleChangeMode} />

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
                orderType={orderType}
                buyPrice={buyPrice}
                quantity={quantity}
                currentPrice={currentPrice}
                orderableCash={orderableCash}
                maxQuantity={maxQuantity}
                onOrderTypeChange={setOrderType}
                onBuyPriceChange={setBuyPrice}
                onQuantityChange={setQuantity}
                onQuickSelectRatio={handleQuickSelectRatio}
                onQuickSelectMax={handleQuickSelectMax}
              />
            </div>
            <div className="shrink-0 px-3 pb-4 pt-2">
              <BuySubmitBar
                mode={mode}
                onClick={() => setIsTradeReportOpen(true)}
                disabled={!canSubmit}
                helperText={submitHelperText}
              />
            </div>
          </div>
        </section>
      </main>

      {isTradeReportOpen ? (
        <AiTradeDecisionModal
          mode={mode}
          report={tradeReport}
          loading={tradeReportLoading}
          error={tradeReportError}
          onRetry={() => void loadTradeReport(true)}
          onClose={() => setIsTradeReportOpen(false)}
          onConfirm={handleSubmitTrade}
          submitting={isSubmitting}
          confirmDisabled={!canSubmit || tradeReportLoading}
        />
      ) : null}

      {/* 임시 개발용: mock 모드 토글 */}
      <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-full bg-gray-800 px-3 py-1.5 opacity-70 hover:opacity-100">
        <span className="text-xs text-white">mock</span>
        <button
          type="button"
          role="switch"
          aria-checked={mockMode ?? false}
          onClick={toggleMockMode}
          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors duration-200 focus:outline-none ${
            mockMode ? "bg-green-400" : "bg-gray-500"
          }`}
        >
          <span
            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform duration-200 ${
              mockMode ? "translate-x-4" : "translate-x-1"
            }`}
          />
        </button>
        <span className={`text-xs font-semibold ${mockMode ? "text-green-400" : "text-gray-400"}`}>
          {mockMode === null ? "..." : mockMode ? "ON" : "OFF"}
        </span>
      </div>
    </div>
  );
};

export default StockBuySellPage;
