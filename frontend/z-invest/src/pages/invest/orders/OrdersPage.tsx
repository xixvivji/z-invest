import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { StockSearchResult } from "@/shared/api/stock";
import {
  cancelOrder,
  getOrderExecutions,
  getOrders,
  updateOrder,
  type OrderExecution,
  type OrderSide,
  type OrderStatus,
  type StockOrder,
} from "@/shared/api/orders";
import { Header } from "@/widgets/header/Header";
import { getIconStyle } from "@/widgets/header/getIconStyle";
import StockSearchModal from "@/widgets/stock-search/StockSearchModal";

type OrderStatusTab = "pending" | "filled";
type PeriodFilter = "all" | "today" | "yesterday";
type SideFilter = "all" | "buy" | "sell";
type RowSide = "buy" | "sell";

type SearchFilter = {
  label: string;
  code?: string;
};

type OrderRow = {
  id: string;
  orderId: number;
  stockCode: string;
  name: string;
  side: RowSide;
  statusLabel: string;
  time: string;
  priceLabel: string;
  quantityLabel: string;
  dateKey: string;
  quantity: number;
  requestedPrice: number | null;
  canEdit: boolean;
};

const PENDING_ORDER_STATUSES = new Set<OrderStatus>([
  "PENDING",
  "SUBMITTED",
  "PARTIALLY_FILLED",
]);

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
const parseDate = (value: string) => new Date(value);

const formatOrderTime = (value: string) =>
  new Intl.DateTimeFormat("ko-KR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(parseDate(value));

const formatPriceLabel = (price: number) => `${price.toLocaleString()}원`;
const formatQuantityLabel = (quantity: number) => `${quantity.toLocaleString()}주`;
const mapSide = (side: OrderSide): RowSide => (side === "BUY" ? "buy" : "sell");

const mapPendingStatusLabel = (status: OrderStatus) => {
  if (status === "PARTIALLY_FILLED") return "부분 체결";
  if (status === "SUBMITTED") return "주문 접수";
  return "대기 중";
};

const toPendingOrder = (item: StockOrder): OrderRow => ({
  id: String(item.orderId),
  orderId: item.orderId,
  stockCode: item.stockCode,
  name: item.stockName,
  side: mapSide(item.side),
  statusLabel: mapPendingStatusLabel(item.status),
  time: formatOrderTime(item.orderedAt),
  priceLabel:
    item.requestedPrice != null
      ? formatPriceLabel(item.requestedPrice)
      : item.orderType === "MARKET"
        ? "시장가"
        : "-",
  quantityLabel: formatQuantityLabel(item.quantity),
  dateKey: formatDateKey(parseDate(item.orderedAt)),
  quantity: item.quantity,
  requestedPrice: item.requestedPrice,
  canEdit: item.orderType === "LIMIT",
});

const toFilledOrder = (item: OrderExecution): OrderRow => ({
  id: String(item.executionId),
  orderId: item.orderId,
  stockCode: item.stockCode,
  name: item.stockName,
  side: mapSide(item.side),
  statusLabel: "체결 완료",
  time: formatOrderTime(item.executedAt),
  priceLabel: formatPriceLabel(item.price),
  quantityLabel: formatQuantityLabel(item.quantity),
  dateKey: formatDateKey(parseDate(item.executedAt)),
  quantity: item.quantity,
  requestedPrice: item.price,
  canEdit: false,
});

const filterRows = (
  rows: OrderRow[],
  searchFilter: SearchFilter | null,
  periodFilter: PeriodFilter,
  sideFilter: SideFilter,
) => {
  const todayKey = formatDateKey(new Date());
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = formatDateKey(yesterday);

  return rows.filter((order) => {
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
};

const groupRowsByDate = (rows: OrderRow[]) =>
  rows.reduce<Record<string, OrderRow[]>>((acc, order) => {
    if (!acc[order.dateKey]) {
      acc[order.dateKey] = [];
    }
    acc[order.dateKey].push(order);
    return acc;
  }, {});

function OrderRows({
  variant,
  onOpenStockSearch,
  searchFilter,
  rows,
  loading,
  error,
  periodFilter,
  sideFilter,
  onChangePeriodFilter,
  onChangeSideFilter,
  actionLoadingOrderId,
  onEditPendingOrder,
  onCancelPendingOrder,
}: {
  variant: OrderStatusTab;
  onOpenStockSearch: () => void;
  searchFilter: SearchFilter | null;
  rows: OrderRow[];
  loading: boolean;
  error: string | null;
  periodFilter: PeriodFilter;
  sideFilter: SideFilter;
  onChangePeriodFilter: (value: PeriodFilter) => void;
  onChangeSideFilter: (value: SideFilter) => void;
  actionLoadingOrderId: number | null;
  onEditPendingOrder: (order: OrderRow) => void;
  onCancelPendingOrder: (order: OrderRow) => void;
}) {
  const todayKey = formatDateKey(new Date());
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = formatDateKey(yesterday);

  const groupedRows = groupRowsByDate(rows);
  const sectionKeys = Object.keys(groupedRows).sort((a, b) => b.localeCompare(a));
  const hasResult = rows.length > 0;
  const periodLabel =
    periodFilter === "all"
      ? "전체"
      : periodFilter === "today"
        ? "오늘"
        : "어제";
  const sideLabel =
    sideFilter === "all" ? "매수/매도" : sideFilter === "buy" ? "매수" : "매도";
  const tabLabel = variant === "pending" ? "미체결" : "체결";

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
          {searchFilter ? `종목: ${searchFilter.label}` : "종목 검색"}
          <span
            className="h-3 w-3 bg-current"
            style={getIconStyle("/icons/header/search.svg")}
          />
        </button>
      </div>

      {loading ? (
        <div className="mb-6 rounded-xl border border-[#E5E7EF] bg-white px-4 py-4 text-center text-[13px] font-semibold text-[#8E94A8]">
          {tabLabel} 주문을 불러오는 중입니다.
        </div>
      ) : error ? (
        <div className="mb-6 rounded-xl border border-[#F2D8D7] bg-white px-4 py-4 text-center text-[13px] font-semibold text-[#D95F59]">
          {error}
        </div>
      ) : !hasResult ? (
        <div className="mb-6 rounded-xl border border-[#E5E7EF] bg-white px-4 py-4 text-center text-[13px] font-semibold text-[#8E94A8]">
          {searchFilter
            ? `${searchFilter.label} 종목의 ${tabLabel} 주문이 없습니다.`
            : `조건에 맞는 ${tabLabel} 주문이 없습니다.`}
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
                    className="border-b border-[#EFF1F5] py-5 last:border-b-0"
                  >
                    <div className="flex items-start justify-between">
                      <div className="min-w-0">
                        <p className="text-[18px] font-extrabold tracking-[-0.03em] text-[#232638]">
                          {item.name}
                        </p>
                        <p className="mt-1 text-[13px] leading-5 text-[#8E94A8]">
                          {item.time} · {item.statusLabel}
                        </p>
                        <p className="mt-1 text-[12px] font-semibold text-[#6B7280]">
                          {item.quantityLabel}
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

                    {variant === "pending" && item.canEdit ? (
                      <div className="mt-4 flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => onEditPendingOrder(item)}
                          disabled={actionLoadingOrderId === item.orderId}
                          className="rounded-full border border-[#D9DDE8] px-4 py-2 text-[12px] font-semibold text-[#2A2D40] disabled:opacity-50"
                        >
                          수정
                        </button>
                        <button
                          type="button"
                          onClick={() => onCancelPendingOrder(item)}
                          disabled={actionLoadingOrderId === item.orderId}
                          className="rounded-full border border-[#F2D8D7] px-4 py-2 text-[12px] font-semibold text-[#D95F59] disabled:opacity-50"
                        >
                          취소
                        </button>
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            </section>
          ))
        : null}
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
  const [orders, setOrders] = useState<StockOrder[]>([]);
  const [filledOrders, setFilledOrders] = useState<OrderExecution[]>([]);
  const [pendingLoading, setPendingLoading] = useState(true);
  const [filledLoading, setFilledLoading] = useState(true);
  const [pendingError, setPendingError] = useState<string | null>(null);
  const [filledError, setFilledError] = useState<string | null>(null);
  const [actionLoadingOrderId, setActionLoadingOrderId] = useState<number | null>(null);

  const loadOrders = async () => {
    const [ordersResult, executionsResult] = await Promise.allSettled([
      getOrders(),
      getOrderExecutions(),
    ]);

    if (ordersResult.status === "fulfilled") {
      setOrders(ordersResult.value);
      setPendingError(null);
    } else {
      setPendingError("미체결 주문을 불러오지 못했습니다.");
    }
    setPendingLoading(false);

    if (executionsResult.status === "fulfilled") {
      setFilledOrders(executionsResult.value);
      setFilledError(null);
    } else {
      setFilledError("체결 내역을 불러오지 못했습니다.");
    }
    setFilledLoading(false);
  };

  useEffect(() => {
    void loadOrders();
  }, []);

  const pendingRows = useMemo(
    () =>
      orders
        .filter((item) => PENDING_ORDER_STATUSES.has(item.status))
        .map(toPendingOrder),
    [orders],
  );

  const filledRows = useMemo(() => filledOrders.map(toFilledOrder), [filledOrders]);

  const filteredPendingRows = useMemo(
    () => filterRows(pendingRows, searchFilter, periodFilter, sideFilter),
    [pendingRows, searchFilter, periodFilter, sideFilter],
  );

  const filteredFilledRows = useMemo(
    () => filterRows(filledRows, searchFilter, periodFilter, sideFilter),
    [filledRows, searchFilter, periodFilter, sideFilter],
  );

  const handleEditPendingOrder = async (order: OrderRow) => {
    const quantityInput = window.prompt("수정할 주문 수량을 입력하세요.", String(order.quantity));
    if (!quantityInput) return;
    const quantity = Number(quantityInput);
    if (!Number.isFinite(quantity) || quantity <= 0) {
      alert("수량은 1 이상이어야 합니다.");
      return;
    }

    const priceInput = window.prompt(
      "수정할 지정가를 입력하세요.",
      String(order.requestedPrice ?? ""),
    );
    if (!priceInput) return;
    const price = Number(priceInput);
    if (!Number.isFinite(price) || price <= 0) {
      alert("지정가는 1원 이상이어야 합니다.");
      return;
    }

    try {
      setActionLoadingOrderId(order.orderId);
      const updated = await updateOrder(order.orderId, { quantity, price });
      const filledImmediately = updated.status === "FILLED";
      alert(
        filledImmediately
          ? "주문 수정 후 즉시 체결되었습니다."
          : "미체결 주문이 수정되었습니다.",
      );
      await loadOrders();
    } catch (error: any) {
      alert(error?.response?.data?.message ?? "주문 수정에 실패했습니다.");
    } finally {
      setActionLoadingOrderId(null);
    }
  };

  const handleCancelPendingOrder = async (order: OrderRow) => {
    const confirmed = window.confirm("이 미체결 주문을 취소할까요?");
    if (!confirmed) return;

    try {
      setActionLoadingOrderId(order.orderId);
      const result = await cancelOrder(order.orderId);
      alert(result.message || "주문이 취소되었습니다.");
      await loadOrders();
    } catch (error: any) {
      alert(error?.response?.data?.message ?? "주문 취소에 실패했습니다.");
    } finally {
      setActionLoadingOrderId(null);
    }
  };

  return (
    <div className="min-h-[calc(100vh-74px)] bg-white">
      <Header
        backgroundClass="bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/65"
        title="주문 내역"
        leftContent={
          <button
            type="button"
            onClick={() => navigate("/invest/holdings")}
            className="flex h-10 w-10 items-center justify-start text-gray-800 active:opacity-50"
            aria-label="뒤로 가기"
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
                미체결 주문 <span className="text-primary">{filteredPendingRows.length}</span>
              </>
            ) : (
              <>
                체결 주문 <span className="text-primary">{filteredFilledRows.length}</span>
              </>
            )}
          </h2>
        </div>

        {activeStatus === "pending" ? (
          <OrderRows
            variant="pending"
            onOpenStockSearch={() => setIsSearchModalOpen(true)}
            searchFilter={searchFilter}
            rows={filteredPendingRows}
            loading={pendingLoading}
            error={pendingError}
            periodFilter={periodFilter}
            sideFilter={sideFilter}
            onChangePeriodFilter={setPeriodFilter}
            onChangeSideFilter={setSideFilter}
            actionLoadingOrderId={actionLoadingOrderId}
            onEditPendingOrder={handleEditPendingOrder}
            onCancelPendingOrder={handleCancelPendingOrder}
          />
        ) : (
          <OrderRows
            variant="filled"
            onOpenStockSearch={() => setIsSearchModalOpen(true)}
            searchFilter={searchFilter}
            rows={filteredFilledRows}
            loading={filledLoading}
            error={filledError}
            periodFilter={periodFilter}
            sideFilter={sideFilter}
            onChangePeriodFilter={setPeriodFilter}
            onChangeSideFilter={setSideFilter}
            actionLoadingOrderId={actionLoadingOrderId}
            onEditPendingOrder={handleEditPendingOrder}
            onCancelPendingOrder={handleCancelPendingOrder}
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
