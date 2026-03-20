import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { StockSearchResult } from "@/shared/api/stock";
import { getOrderExecutions, type OrderExecution } from "@/shared/api/orders";
import { Header } from "@/widgets/header/Header";
import { getIconStyle } from "@/widgets/header/getIconStyle";
import StockSearchModal from "@/widgets/stock-search/StockSearchModal";

type OrderStatusTab = "pending" | "filled";
type PeriodFilter = "all" | "today" | "yesterday";
type SideFilter = "all" | "buy" | "sell";

type FilledOrder = {
  id: string;
  stockCode: string;
  name: string;
  side: "buy" | "sell";
  statusLabel: string;
  time: string;
  priceLabel: string;
  dateKey: string;
};

type SearchFilter = {
  label: string;
  code?: string;
};

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

const formatDateKey = (date: Date) => {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatDateText = (dateKey: string) => dateKey.replaceAll("-", ".");

const formatExecutionTime = (value: string) =>
  new Intl.DateTimeFormat("ko-KR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(value));

const formatExecutionPrice = (price: number) => `${price.toLocaleString()}원`;

const mapExecutionSide = (side: OrderExecution["side"]): "buy" | "sell" =>
  side === "BUY" ? "buy" : "sell";

const toFilledOrder = (item: OrderExecution): FilledOrder => ({
  id: String(item.executionId),
  stockCode: item.stockCode,
  name: item.stockName,
  side: mapExecutionSide(item.side),
  statusLabel: "체결완료",
  time: formatExecutionTime(item.executedAt),
  priceLabel: formatExecutionPrice(item.price),
  dateKey: formatDateKey(new Date(item.executedAt)),
});

function FilledRows({
  onOpenStockSearch,
  searchFilter,
  rows,
  loading,
  error,
  periodFilter,
  sideFilter,
  onChangePeriodFilter,
  onChangeSideFilter,
}: {
  onOpenStockSearch: () => void;
  searchFilter: SearchFilter | null;
  rows: FilledOrder[];
  loading: boolean;
  error: string | null;
  periodFilter: PeriodFilter;
  sideFilter: SideFilter;
  onChangePeriodFilter: (value: PeriodFilter) => void;
  onChangeSideFilter: (value: SideFilter) => void;
}) {
  const todayKey = formatDateKey(new Date());
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = formatDateKey(yesterday);

  const filteredRows = rows.filter((order) => {
    const stockMatched =
      !searchFilter ||
      order.name.includes(searchFilter.label) ||
      order.stockCode.includes(searchFilter.code ?? searchFilter.label);
    const sideMatched = sideFilter === "all" || order.side === sideFilter;
    const periodMatched =
      periodFilter === "all" ||
      (periodFilter === "today" && order.dateKey === todayKey) ||
      (periodFilter === "yesterday" && order.dateKey === yesterdayKey);

    return stockMatched && sideMatched && periodMatched;
  });

  const groupedRows = filteredRows.reduce<Record<string, FilledOrder[]>>(
    (acc, order) => {
      if (!acc[order.dateKey]) {
        acc[order.dateKey] = [];
      }

      acc[order.dateKey].push(order);
      return acc;
    },
    {},
  );

  const sectionKeys = Object.keys(groupedRows).sort((a, b) => b.localeCompare(a));
  const hasResult = filteredRows.length > 0;
  const periodLabel =
    periodFilter === "all"
      ? "전체"
      : periodFilter === "today"
        ? "오늘"
        : "어제";
  const sideLabel =
    sideFilter === "all" ? "매수/매도" : sideFilter === "buy" ? "매수" : "매도";

  const cyclePeriodFilter = () => {
    onChangePeriodFilter(
      periodFilter === "all"
        ? "today"
        : periodFilter === "today"
          ? "yesterday"
          : "all",
    );
  };

  const cycleSideFilter = () => {
    onChangeSideFilter(
      sideFilter === "all" ? "buy" : sideFilter === "buy" ? "sell" : "all",
    );
  };

  const renderSectionLabel = (dateKey: string) => {
    if (dateKey === todayKey) return "오늘";
    if (dateKey === yesterdayKey) return `어제 (${formatDateText(dateKey)})`;
    return formatDateText(dateKey);
  };

  return (
    <div className="px-4 pb-24">
      <div className="mb-5 flex gap-2 overflow-x-auto">
        <button
          type="button"
          onClick={cyclePeriodFilter}
          className="flex h-9 shrink-0 items-center gap-1 rounded-full bg-[#EFF1F6] px-4 text-[13px] font-semibold text-[#2A2D40]"
        >
          {periodLabel}
          <span className="text-[10px]">▼</span>
        </button>

        <button
          type="button"
          onClick={cycleSideFilter}
          className="flex h-9 shrink-0 items-center gap-1 rounded-full bg-[#EFF1F6] px-4 text-[13px] font-semibold text-[#2A2D40]"
        >
          {sideLabel}
          <span className="text-[10px]">▼</span>
        </button>

        <button
          type="button"
          onClick={onOpenStockSearch}
          className="flex h-9 shrink-0 items-center gap-2 rounded-full bg-[#EFF1F6] px-4 text-[13px] font-semibold text-[#2A2D40]"
        >
          {searchFilter ? `종목: ${searchFilter.label}` : "종목"}
          <span
            className="h-3 w-3 bg-current"
            style={getIconStyle("/icons/header/search.svg")}
          />
        </button>
      </div>

      {loading ? (
        <div className="mb-6 rounded-xl border border-[#E5E7EF] bg-white px-4 py-4 text-center text-[13px] font-semibold text-[#8E94A8]">
          체결 주문을 불러오는 중입니다.
        </div>
      ) : error ? (
        <div className="mb-6 rounded-xl border border-[#F2D8D7] bg-white px-4 py-4 text-center text-[13px] font-semibold text-[#D95F59]">
          {error}
        </div>
      ) : !hasResult ? (
        <div className="mb-6 rounded-xl border border-[#E5E7EF] bg-white px-4 py-4 text-center text-[13px] font-semibold text-[#8E94A8]">
          {searchFilter
            ? `체결 주문 내에 ${searchFilter.label} 종목이 없습니다.`
            : "조건에 맞는 체결 주문이 없습니다."}
        </div>
      ) : null}

      {!loading && !error
        ? sectionKeys.map((sectionKey) => (
            <section key={sectionKey} className="mb-10 last:mb-0">
              <p className="mb-4 text-[13px] font-bold text-[#9BA1B6]">
                {renderSectionLabel(sectionKey)}
              </p>
              <div>
                {groupedRows[sectionKey].map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between border-b border-[#EFF1F5] py-5 last:border-b-0"
                  >
                    <div className="min-w-0">
                      <p className="text-[18px] font-extrabold tracking-[-0.03em] text-[#232638]">
                        {item.name}
                      </p>
                      <p className="mt-1 text-[13px] leading-5 text-[#8E94A8]">
                        {item.time} · {item.statusLabel}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[18px] font-extrabold tracking-[-0.03em] text-[#232638]">
                        {item.priceLabel}
                      </p>
                      <p
                        className={cx(
                          "mt-2 text-[12px] font-bold",
                          item.side === "buy"
                            ? "text-[#5E5AF0]"
                            : "text-[#F26E63]",
                        )}
                      >
                        {item.side === "buy" ? "매수" : "매도"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))
        : null}
    </div>
  );
}

function PendingRows() {
  return (
    <div className="space-y-4 px-3 pb-24">
      <div className="rounded-[18px] border border-[#E8E9F0] bg-white px-4 py-8 text-center text-[14px] font-semibold text-[#8E94A8] shadow-[0_4px_12px_rgba(33,37,52,0.04)]">
        미체결 주문이 없습니다.
      </div>

      <div className="rounded-[16px] border border-[#DFE2F0] bg-[#F5F6FC] px-4 py-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#7C76E8] text-[12px] font-bold text-[#7C76E8]">
            i
          </div>
          <p className="text-[12px] leading-6 text-[#656B7D]">
            미체결 주문은 시장 상황에 따라 체결되지 않을 수 있습니다. 해외 주식
            주문은 거래 시간에 따라 지연될 수 있습니다.
          </p>
        </div>
      </div>
    </div>
  );
}

const OrdersPage = () => {
  const navigate = useNavigate();
  const [activeStatus, setActiveStatus] = useState<OrderStatusTab>("pending");
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [searchFilter, setSearchFilter] = useState<SearchFilter | null>(null);
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>("all");
  const [sideFilter, setSideFilter] = useState<SideFilter>("all");
  const [filledOrders, setFilledOrders] = useState<FilledOrder[]>([]);
  const [filledLoading, setFilledLoading] = useState(true);
  const [filledError, setFilledError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    getOrderExecutions()
      .then((data) => {
        if (!isMounted) return;
        setFilledOrders(data.map(toFilledOrder));
      })
      .catch(() => {
        if (!isMounted) return;
        setFilledError("체결 주문을 불러오지 못했습니다.");
      })
      .finally(() => {
        if (isMounted) {
          setFilledLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const todayKey = formatDateKey(new Date());
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = formatDateKey(yesterday);

  const filledCount = filledOrders.filter((order) => {
    const stockMatched =
      !searchFilter ||
      order.name.includes(searchFilter.label) ||
      order.stockCode.includes(searchFilter.code ?? searchFilter.label);
    const sideMatched = sideFilter === "all" || order.side === sideFilter;
    const periodMatched =
      periodFilter === "all" ||
      (periodFilter === "today" && order.dateKey === todayKey) ||
      (periodFilter === "yesterday" && order.dateKey === yesterdayKey);

    return stockMatched && sideMatched && periodMatched;
  }).length;

  return (
    <div className="min-h-[calc(100vh-74px)] bg-white">
      <Header
        backgroundClass="bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/65"
        title="주문내역"
        leftContent={
          <button
            type="button"
            onClick={() => navigate("/invest/holdings")}
            className="flex h-10 w-10 items-center justify-start text-gray-800 active:opacity-50"
            aria-label="뒤로가기"
          >
            <span
              className="h-5 w-5 bg-current"
              style={getIconStyle("/icons/header/back.svg")}
            />
          </button>
        }
      />

      <main className="pb-8 pt-14">
        <div className="sticky top-14 z-30 border-b border-[#E5E7EF] bg-white">
          <div className="grid grid-cols-2 text-center">
            <button
              type="button"
              onClick={() => setActiveStatus("pending")}
              className={cx(
                "border-b-[3px] pb-3 pt-2 text-[15px] font-bold",
                activeStatus === "pending"
                  ? "border-primary text-primary"
                  : "border-transparent text-[#A2A7B7]",
              )}
            >
              미체결
            </button>
            <button
              type="button"
              onClick={() => setActiveStatus("filled")}
              className={cx(
                "border-b-[3px] pb-3 pt-2 text-[15px] font-bold",
                activeStatus === "filled"
                  ? "border-primary text-primary"
                  : "border-transparent text-[#A2A7B7]",
              )}
            >
              체결
            </button>
          </div>
        </div>

        <div className="px-3 pb-3 pt-3">
          <h2 className="text-[17px] font-extrabold tracking-[-0.03em] text-[#232638]">
            {activeStatus === "pending" ? (
              <>
                미체결 주문 <span className="text-primary">0</span>
              </>
            ) : (
              <>
                체결 주문 <span className="text-primary">{filledCount}</span>
              </>
            )}
          </h2>
        </div>

        {activeStatus === "pending" ? (
          <PendingRows />
        ) : (
          <FilledRows
            onOpenStockSearch={() => setIsSearchModalOpen(true)}
            searchFilter={searchFilter}
            rows={filledOrders}
            loading={filledLoading}
            error={filledError}
            periodFilter={periodFilter}
            sideFilter={sideFilter}
            onChangePeriodFilter={setPeriodFilter}
            onChangeSideFilter={setSideFilter}
          />
        )}
      </main>

      <StockSearchModal
        open={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        onSelectStock={(stock) => {
          setIsSearchModalOpen(false);

          if (typeof stock === "string") {
            setSearchFilter({ label: stock, code: stock });
            return;
          }

          const selectedStock = stock as StockSearchResult;
          setSearchFilter({
            label: selectedStock.name,
            code: selectedStock.code,
          });
        }}
      />
    </div>
  );
};

export default OrdersPage;
