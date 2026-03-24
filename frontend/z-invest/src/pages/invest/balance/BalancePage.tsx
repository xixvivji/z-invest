import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getHoldings } from "@/shared/api/holdings";
import { getMyProfile } from "@/shared/api/profile";
import { Header } from "@/widgets/header/Header";
import { getIconStyle } from "@/widgets/header/getIconStyle";
import InvestTopTabs from "@/pages/invest/shared/InvestTopTabs";
import { getChangeRateTextClass } from "@/pages/invest/shared/stockDisplay";
import { useLiveStockPrices } from "@/pages/invest/shared/useLiveStockPrices";
import StockSearchModal from "@/widgets/stock-search/StockSearchModal";

type HoldingApiItem = {
  holdingId: number;
  stockCode: string;
  stockName: string;
  sector?: string | null;
  market: string;
  quantity: number;
  averagePrice: number;
  currentPrice: number;
  evaluationAmount: number;
  purchaseAmount: number;
  profitLoss: number;
  profitRate: number;
  changePrice: number;
  changeRate: number;
  changeDirection: "UP" | "DOWN" | "EVEN";
};

const formatCurrency = (value: number) => `${value.toLocaleString()}원`;

const formatSignedCurrency = (value: number) => {
  const sign = value > 0 ? "+" : value < 0 ? "-" : "";
  return `${sign}${Math.abs(value).toLocaleString()}원`;
};

const formatSignedNumber = (value: number) => {
  const sign = value > 0 ? "+" : value < 0 ? "-" : "";
  return `${sign}${Math.abs(value).toLocaleString()}`;
};

const formatSignedRate = (value: number) => {
  const sign = value > 0 ? "+" : value < 0 ? "-" : "";
  return `${sign}${Math.abs(value).toFixed(2)}%`;
};

const getProfitDirection = (value: number): "UP" | "DOWN" | "EVEN" => {
  if (value > 0) return "UP";
  if (value < 0) return "DOWN";
  return "EVEN";
};

const getAvatarTone = (stockCode: string) => {
  const seed = stockCode
    .split("")
    .reduce((acc, char) => acc + char.charCodeAt(0), 0);

  switch (seed % 5) {
    case 0:
      return "bg-[#dfe2ff] text-[#4b51d9]";
    case 1:
      return "bg-[#ebe8ff] text-[#6b57dd]";
    case 2:
      return "bg-[#dae8ff] text-[#4679d8]";
    case 3:
      return "bg-[#e8ecf3] text-[#697387]";
    default:
      return "bg-[#f7e4d8] text-[#9d5f2c]";
  }
};

const FilterIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-[18px] w-[18px]"
    aria-hidden="true"
  >
    <path d="M4 6h16" />
    <path d="M7 12h10" />
    <path d="M10 18h4" />
  </svg>
);

const BalancePage = () => {
  const navigate = useNavigate();
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [holdings, setHoldings] = useState<HoldingApiItem[]>([]);
  const [cashBalance, setCashBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const livePrices = useLiveStockPrices(
    holdings.map((holding) => holding.stockCode),
  );

  useEffect(() => {
    let isMounted = true;

    async function loadBalancePage() {
      const [holdingsResult, profileResult] = await Promise.allSettled([
        getHoldings(),
        getMyProfile(),
      ]);

      if (holdingsResult.status === "fulfilled") {
        if (isMounted) {
          setHoldings(holdingsResult.value.data || []);
        }
      } else if (isMounted) {
        setError("잔고 및 주식 정보를 불러오지 못했습니다.");
      }

      if (profileResult.status === "fulfilled" && isMounted) {
        setCashBalance(
          profileResult.value.data.investmentAccount?.cashBalance ?? 0,
        );
      }

      if (isMounted) {
        setLoading(false);
      }
    }

    void loadBalancePage();

    return () => {
      isMounted = false;
    };
  }, []);

  const totalStockValue = holdings.reduce((sum, item) => {
    const currentPrice =
      livePrices[item.stockCode]?.currentPrice ?? item.currentPrice;
    return sum + currentPrice * item.quantity;
  }, 0);
  const totalPurchaseAmount = holdings.reduce(
    (sum, item) => sum + item.purchaseAmount,
    0,
  );
  const totalProfitLoss = holdings.reduce((sum, item) => {
    const currentPrice =
      livePrices[item.stockCode]?.currentPrice ?? item.currentPrice;
    return sum + (currentPrice * item.quantity - item.purchaseAmount);
  }, 0);
  const totalBalance = cashBalance + totalStockValue;
  const totalProfitRate =
    totalPurchaseAmount > 0 ? (totalProfitLoss / totalPurchaseAmount) * 100 : 0;
  const totalProfitDirection = getProfitDirection(totalProfitLoss);
  const profitToneClass =
    totalProfitDirection === "UP"
      ? "bg-[#ffe4e1]/70 text-[#e45757]"
      : totalProfitDirection === "DOWN"
        ? "bg-[#e8ecff] text-[#5a6fd8]"
        : "bg-slate-100 text-slate-700";
  const profitTextClass = getChangeRateTextClass(totalProfitDirection);

  return (
    <div className="min-h-[calc(100vh-74px)] bg-white">
      <Header
        backgroundClass="bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/65"
        title="잔고 및 손익"
        leftContent={
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex h-10 w-10 items-center justify-start text-gray-800 active:opacity-50"
            aria-label="뒤로가기"
          >
            <span
              className="h-5 w-5 bg-current"
              style={getIconStyle("/icons/header/back.svg")}
            />
          </button>
        }
        rightContent={
          <button
            type="button"
            onClick={() => setIsSearchModalOpen(true)}
            className="flex h-10 w-10 items-center justify-end text-gray-800 active:opacity-50"
            aria-label="종목 검색"
          >
            <span
              className="h-5 w-5 bg-current"
              style={getIconStyle("/icons/header/search.svg")}
            />
          </button>
        }
      />

      <main className="mx-auto max-w-[430px] pb-28 pt-14">
        <div className="sticky top-14 z-30 bg-white">
          <InvestTopTabs activeTab="balance" />
        </div>

        <section className="px-6 py-8">
          <div className="group relative overflow-hidden rounded-[2rem] bg-[#f5f2fe] p-8 shadow-[0_24px_48px_rgba(56,49,94,0.08)]">
            <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#4648d4]/10 blur-3xl transition-colors group-hover:bg-[#4648d4]/15" />
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#6f7197]">
              평가 손익
            </p>
            <div className="flex items-baseline gap-2">
              <h2 className="text-4xl font-extrabold tracking-[-0.04em] text-[#1f2030]">
                {loading ? "-" : totalBalance.toLocaleString()}
              </h2>
              <span className="text-xl font-bold text-[#1f2030]">원</span>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <div
                className={`flex items-center rounded-full px-3 py-1 text-sm font-bold ${profitToneClass}`}
              >
                <span>
                  {loading ? "-" : formatSignedCurrency(totalProfitLoss)}
                </span>
              </div>
              <span className={`text-sm font-bold ${profitTextClass}`}>
                {loading ? "-" : formatSignedRate(totalProfitRate)}
              </span>
            </div>
          </div>
        </section>

        <section className="space-y-2 px-6">
          <div className="mb-4 flex items-center justify-between px-1">
            <h3 className="text-lg font-bold tracking-[-0.03em] text-[#202235]">
              나의 보유 주식
            </h3>
            <button
              type="button"
              className="text-[#8d8ca3] active:opacity-60"
              aria-label="필터"
            >
              <FilterIcon />
            </button>
          </div>

          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="flex animate-pulse items-center justify-between rounded-2xl bg-white px-4 py-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-[#ebe8f4]" />
                    <div className="space-y-2">
                      <div className="h-4 w-24 rounded bg-[#ebe8f4]" />
                      <div className="h-3 w-20 rounded bg-[#ebe8f4]" />
                    </div>
                  </div>
                  <div className="space-y-2 text-right">
                    <div className="ml-auto h-4 w-20 rounded bg-[#ebe8f4]" />
                    <div className="ml-auto h-3 w-16 rounded bg-[#ebe8f4]" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="rounded-3xl bg-white px-5 py-10 text-center text-sm font-semibold text-[#8d8ca3] shadow-[0_20px_40px_rgba(56,49,94,0.04)]">
              {error}
            </div>
          ) : holdings.length === 0 ? (
            <div className="rounded-3xl bg-white px-5 py-10 text-center text-sm font-semibold text-[#8d8ca3] shadow-[0_20px_40px_rgba(56,49,94,0.04)]">
              보유 중인 주식이 없습니다.
            </div>
          ) : (
            holdings.map((item) => {
              const currentPrice =
                livePrices[item.stockCode]?.currentPrice ?? item.currentPrice;
              const evaluationAmount = currentPrice * item.quantity;
              const profitLoss = evaluationAmount - item.purchaseAmount;
              const profitRate =
                item.purchaseAmount > 0
                  ? (profitLoss / item.purchaseAmount) * 100
                  : 0;
              const profitDirection = getProfitDirection(profitLoss);

              return (
                <button
                  key={item.holdingId}
                  type="button"
                  onClick={() => navigate(`/stock/${item.stockCode}`)}
                  className="group flex w-full items-center justify-between rounded-2xl bg-white px-4 py-4 text-left shadow-[0_16px_32px_rgba(56,49,94,0.04)] transition-colors hover:bg-[#f7f7fb]"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-full text-lg font-bold ${getAvatarTone(
                        item.stockCode,
                      )}`}
                    >
                      {item.stockName.slice(0, 1)}
                    </div>
                    <div>
                      <h4 className="font-bold text-[#1f2030]">
                        {item.stockName}
                      </h4>
                      <p className="text-[11px] font-semibold tracking-[0.04em] text-[#86849c]">
                        보유수량 {item.quantity.toLocaleString()}주
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold tabular-nums text-[#1f2030]">
                      {formatCurrency(evaluationAmount)}
                    </div>
                    <div
                      className={`text-sm font-medium tabular-nums ${getChangeRateTextClass(
                        profitDirection,
                      )}`}
                    >
                      {`${formatSignedNumber(profitLoss)}(${formatSignedRate(profitRate)})`}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </section>
      </main>

      <StockSearchModal
        open={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        onSelectStock={(stock) => {
          setIsSearchModalOpen(false);

          let code: string | undefined;

          if (typeof stock === "string") {
            code = stock;
          } else if (
            stock &&
            typeof stock === "object" &&
            "code" in stock &&
            typeof (stock as { code?: unknown }).code === "string"
          ) {
            code = (stock as { code: string }).code;
          } else if (
            stock &&
            typeof stock === "object" &&
            "stockCode" in stock &&
            typeof (stock as { stockCode?: unknown }).stockCode === "string"
          ) {
            code = (stock as { stockCode: string }).stockCode;
          }

          if (code) {
            navigate(`/stock/${code}`);
          }
        }}
      />
    </div>
  );
};

export default BalancePage;
