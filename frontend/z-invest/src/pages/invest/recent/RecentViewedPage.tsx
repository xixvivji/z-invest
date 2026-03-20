import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/widgets/header/Header";
import { getIconStyle } from "@/widgets/header/getIconStyle";
import InvestTopTabs from "@/pages/invest/shared/InvestTopTabs";
import {
  formatChangeRateLabel,
  formatStockPriceLabel,
  getChangeRateTextClass,
} from "@/pages/invest/shared/stockDisplay";
import { useLiveStockPrices } from "@/pages/invest/shared/useLiveStockPrices";
import StockSearchModal from "@/widgets/stock-search/StockSearchModal";
import {
  getRecentViewedStocks,
  type RecentViewedStock,
} from "@/shared/api/recent";

const RecentViewedPage = () => {
  const navigate = useNavigate();
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [recentStocks, setRecentStocks] = useState<RecentViewedStock[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const livePrices = useLiveStockPrices(
    recentStocks.map((stock) => stock.stockCode),
  );

  useEffect(() => {
    let isMounted = true;

    getRecentViewedStocks()
      .then((stocks) => {
        if (!isMounted) return;
        setRecentStocks(stocks ?? []);
      })
      .catch(() => {
        if (!isMounted) return;
        setRecentStocks([]);
        setError("최근조회 목록을 불러오지 못했습니다.");
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="min-h-[calc(100vh-74px)] bg-white">
      <Header
        backgroundClass="bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/65"
        title="최근조회"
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
          <InvestTopTabs activeTab="recent" />
        </div>

        <div className="bg-white pb-24">
          {loading ? (
            <div className="px-4 py-10 text-center text-sm text-slate-400">
              최근조회 종목을 불러오는 중입니다.
            </div>
          ) : error ? (
            <div className="px-4 py-10 text-center text-sm text-red-400">
              {error}
            </div>
          ) : recentStocks.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-slate-400">
              최근 조회한 종목이 없습니다.
            </div>
          ) : (
            recentStocks.map((item) => (
              <button
                key={item.recentViewedId}
                type="button"
                onClick={() => navigate(`/stock/${item.stockCode}`)}
                className="flex w-full items-center gap-4 border-b border-slate-100 bg-white px-4 py-3 text-left"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-lg font-bold text-slate-700">
                  {(item.stockName || item.stockCode).slice(0, 1)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-bold text-slate-900">
                    {item.stockName}
                  </p>
                  <p className="text-xs font-medium text-slate-500">
                    {item.sector?.trim() || "-"} | {item.market}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-base font-bold text-slate-900">
                    {formatStockPriceLabel(
                      livePrices[item.stockCode]?.currentPrice ?? item.currentPrice,
                    )}
                  </p>
                  <p
                    className={`text-sm font-bold ${getChangeRateTextClass(
                      livePrices[item.stockCode]?.changeDirection ??
                        item.changeDirection,
                    )}`}
                  >
                    {formatChangeRateLabel(
                      livePrices[item.stockCode]?.changeRate ?? item.changeRate,
                      livePrices[item.stockCode]?.changeDirection ??
                        item.changeDirection,
                    )}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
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

export default RecentViewedPage;
