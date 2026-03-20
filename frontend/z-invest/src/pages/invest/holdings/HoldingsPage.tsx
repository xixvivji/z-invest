import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getHoldings } from "@/shared/api/holdings";
import { getStockDetail, type StockPrice } from "@/shared/api/stock";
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

type StockRow = {
  name: string;
  symbol: string;
  sectorLabel: string;
  market: string;
  currentPrice: number;
  changeRate: number;
  changeDirection: "UP" | "DOWN" | "EVEN";
};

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

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function symbolToColor(symbol: string) {
  if (symbol === "005930") return "bg-blue-100 text-blue-600";
  if (symbol === "AAPL") return "bg-slate-100 text-slate-700";
  if (symbol === "NVDA") return "bg-green-100 text-green-600";
  if (symbol === "TSLA") return "bg-red-100 text-red-600";
  return "bg-yellow-100 text-yellow-700";
}

function StockRows({
  rows,
  livePrices,
}: {
  rows: StockRow[];
  livePrices: Record<string, StockPrice>;
}) {
  const navigate = useNavigate();

  if (rows.length === 0) {
    return (
      <div className="px-4 py-16 text-center text-sm font-medium text-slate-400">
        표시할 종목이 없습니다.
      </div>
    );
  }

  return (
    <div className="bg-white pb-24">
      {rows.map((item) => (
        <button
          key={`${item.symbol}-${item.name}`}
          type="button"
          onClick={() => navigate(`/stock/${item.symbol}`)}
          className="flex w-full items-center gap-4 border-b border-slate-100 bg-white px-4 py-3 text-left"
        >
          {(() => {
            const livePrice = livePrices[item.symbol];
            const currentPrice = livePrice?.currentPrice ?? item.currentPrice;
            const changeRate = livePrice?.changeRate ?? item.changeRate;
            const changeDirection =
              livePrice?.changeDirection ?? item.changeDirection;

            return (
              <>
          <div
            className={cx(
              "flex h-12 w-12 items-center justify-center rounded-full text-lg font-bold",
              symbolToColor(item.symbol),
            )}
          >
            {item.name.slice(0, 1)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-base font-bold text-slate-900">
              {item.name}
            </p>
            <p className="text-xs font-medium text-slate-500">
              {item.sectorLabel} | {item.market}
            </p>
          </div>
          <div className="text-right">
            <p className="text-base font-bold text-slate-900">
              {formatStockPriceLabel(currentPrice)}
            </p>
            <p
              className={cx(
                "text-sm font-bold",
                getChangeRateTextClass(changeDirection),
              )}
            >
              {formatChangeRateLabel(changeRate, changeDirection)}
            </p>
          </div>
              </>
            );
          })()}
        </button>
      ))}
    </div>
  );
}

const HoldingsPage = () => {
  const navigate = useNavigate();
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [rows, setRows] = useState<StockRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const livePrices = useLiveStockPrices(rows.map((row) => row.symbol));

  useEffect(() => {
    let isMounted = true;

    async function fetchHoldings() {
      try {
        const res = await getHoldings();
        const data: HoldingApiItem[] = res.data || [];
        const mapped: StockRow[] = await Promise.all(
          data.map(async (item) => {
            let sectorLabel = item.sector?.trim();

            if (!sectorLabel) {
              try {
                const stockDetail = await getStockDetail(item.stockCode);
                sectorLabel = stockDetail.sector?.trim();
              } catch {
                sectorLabel = "";
              }
            }

            return {
              name: item.stockName,
              symbol: item.stockCode,
              sectorLabel: sectorLabel || "-",
              market: item.market,
              currentPrice: item.currentPrice,
              changeRate: item.changeRate,
              changeDirection: item.changeDirection,
            };
          }),
        );

        if (!isMounted) return;
        setRows(mapped);
      } catch {
        if (!isMounted) return;
        setError("보유 종목을 불러오지 못했습니다.");
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    void fetchHoldings();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="min-h-[calc(100vh-74px)] bg-white">
      <Header
        backgroundClass="bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/65"
        title="보유종목"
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
          <InvestTopTabs activeTab="holdings" />
        </div>

        {loading ? (
          <div className="py-16 text-center text-slate-400">불러오는 중...</div>
        ) : error ? (
          <div className="py-16 text-center text-red-400">{error}</div>
        ) : (
          <StockRows rows={rows} livePrices={livePrices} />
        )}
      </main>

      <StockSearchModal
        open={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        onSelectStock={(stock) => {
          setIsSearchModalOpen(false);

          let code: string | undefined;

          if (typeof stock === "string") {
            code = stock;
          } else if (stock && typeof stock === "object" && "code" in stock) {
            code = (stock as { code: string }).code;
          }

          if (code) {
            navigate(`/stock/${code}`);
          }
        }}
      />
    </div>
  );
};

export default HoldingsPage;
