import { useEffect, useMemo, useRef, useState } from "react";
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
import { Button } from "@/shared/ui/button";
import XIcon from "@/shared/assets/icons/X.svg";
import InvestTopTabs from "@/pages/invest/shared/InvestTopTabs";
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

type DropdownFilterKey = "period" | "side";

type FeedbackMessage = {
  type: "success" | "error";
  text: string;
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

const PERIOD_FILTER_OPTIONS: Array<{ value: PeriodFilter; label: string }> = [
  { value: "all", label: "전체" },
  { value: "today", label: "오늘" },
  { value: "yesterday", label: "어제" },
];

const SIDE_FILTER_OPTIONS: Array<{ value: SideFilter; label: string }> = [
  { value: "all", label: "매수/매도" },
  { value: "buy", label: "매수" },
  { value: "sell", label: "매도" },
];

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function DropdownFilterChip<T extends string>({
  label,
  value,
  options,
  open,
  onToggle,
  onSelect,
}: {
  label: string;
  value: T;
  options: Array<{ value: T; label: string }>;
  open: boolean;
  onToggle: () => void;
  onSelect: (value: T) => void;
}) {
  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={onToggle}
        className="flex h-9 shrink-0 items-center gap-1 rounded-full bg-[#EFF1F6] px-4 text-[13px] font-semibold text-[#2A2D40]"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        {label}
        <span
          className={cx("text-[10px] transition-transform", open && "rotate-180")}
        >
          ▼
        </span>
      </button>

      {open ? (
        <div className="absolute left-0 top-[calc(100%+8px)] z-30 min-w-full rounded-[18px] border border-[#E5E7EF] bg-white p-1 shadow-[0_14px_32px_rgba(31,36,53,0.12)]">
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => onSelect(option.value)}
              className={cx(
                "flex w-full whitespace-nowrap rounded-[14px] px-3 py-2 text-left text-[13px] font-semibold",
                value === option.value
                  ? "bg-[#F4F1FF] text-primary"
                  : "text-[#2A2D40] hover:bg-[#F6F7FB]",
              )}
              role="option"
              aria-selected={value === option.value}
            >
              {option.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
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
  onClearSearchFilter,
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
  onClearSearchFilter: () => void;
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
  const filterBarRef = useRef<HTMLDivElement | null>(null);
  const [openDropdown, setOpenDropdown] = useState<DropdownFilterKey | null>(null);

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

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (!filterBarRef.current?.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    };

    window.addEventListener("pointerdown", handlePointerDown);
    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, []);

  const renderSectionLabel = (dateKey: string) => {
    if (dateKey === todayKey) return "오늘";
    if (dateKey === yesterdayKey) return `어제 (${formatDateText(dateKey)})`;
    return formatDateText(dateKey);
  };

  return (
    <div className="px-4 pb-24">
      <div ref={filterBarRef} className="relative z-10 mb-5 flex flex-wrap gap-2">
        <DropdownFilterChip
          label={periodLabel}
          value={periodFilter}
          options={PERIOD_FILTER_OPTIONS}
          open={openDropdown === "period"}
          onToggle={() =>
            setOpenDropdown((current) => (current === "period" ? null : "period"))
          }
          onSelect={(value) => {
            onChangePeriodFilter(value);
            setOpenDropdown(null);
          }}
        />

        <DropdownFilterChip
          label={sideLabel}
          value={sideFilter}
          options={SIDE_FILTER_OPTIONS}
          open={openDropdown === "side"}
          onToggle={() =>
            setOpenDropdown((current) => (current === "side" ? null : "side"))
          }
          onSelect={(value) => {
            onChangeSideFilter(value);
            setOpenDropdown(null);
          }}
        />

        <button
          type="button"
          onClick={() => {
            setOpenDropdown(null);

            if (searchFilter) {
              onClearSearchFilter();
              return;
            }

            onOpenStockSearch();
          }}
          className="flex h-9 shrink-0 items-center gap-2 rounded-full bg-[#EFF1F6] px-4 text-[13px] font-semibold text-[#2A2D40]"
        >
          {searchFilter ? `종목: ${searchFilter.label}` : "종목 검색"}
          <span
            className="h-3 w-3 bg-current"
            style={getIconStyle(searchFilter ? "/icons/header/X.svg" : "/icons/header/search.svg")}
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

function EditPendingOrderModal({
  order,
  quantityInput,
  priceInput,
  errorMessage,
  isSubmitting,
  onQuantityChange,
  onPriceChange,
  onClose,
  onSubmit,
}: {
  order: OrderRow | null;
  quantityInput: string;
  priceInput: string;
  errorMessage: string | null;
  isSubmitting: boolean;
  onQuantityChange: (value: string) => void;
  onPriceChange: (value: string) => void;
  onClose: () => void;
  onSubmit: () => void;
}) {
  if (!order) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[120] flex items-end justify-center bg-[rgba(17,23,38,0.42)] px-4 pb-6 pt-20 sm:items-center">
      <button
        type="button"
        aria-label="주문 수정 닫기"
        className="absolute inset-0"
        onClick={onClose}
        disabled={isSubmitting}
      />

      <form
        className="relative z-[121] w-full max-w-[420px] rounded-[28px] bg-white px-6 py-6 shadow-[0_24px_48px_rgba(22,26,38,0.24)]"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-[20px] font-bold tracking-[-0.03em] text-[#20253A]">
              미체결 주문 수정
            </h2>
            <p className="mt-2 text-[14px] font-medium text-[#8B90A0]">
              수량과 지정가를 다시 입력해 주문을 수정하세요.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="disabled:opacity-40"
            aria-label="닫기"
          >
            <img src={XIcon} alt="" className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 rounded-[20px] bg-[#F7F8FB] px-4 py-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[17px] font-bold tracking-[-0.03em] text-[#232638]">
                {order.name}
              </p>
              <p className="mt-1 text-[12px] font-medium text-[#8E94A8]">
                {order.stockCode}
              </p>
            </div>
            <span
              className={cx(
                "rounded-full px-3 py-1 text-[12px] font-bold",
                order.side === "buy"
                  ? "bg-[#EFEEFF] text-primary"
                  : "bg-[#FFF1F0] text-[#D95F59]",
              )}
            >
              {order.side === "buy" ? "매수" : "매도"}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 text-[12px]">
            <div className="rounded-[16px] bg-white px-4 py-3">
              <p className="font-medium text-[#9BA1B6]">기존 수량</p>
              <p className="mt-1 text-[15px] font-bold text-[#232638]">
                {formatQuantityLabel(order.quantity)}
              </p>
            </div>
            <div className="rounded-[16px] bg-white px-4 py-3">
              <p className="font-medium text-[#9BA1B6]">기존 지정가</p>
              <p className="mt-1 text-[15px] font-bold text-[#232638]">
                {order.requestedPrice != null
                  ? formatPriceLabel(order.requestedPrice)
                  : "-"}
              </p>
            </div>
          </div>
        </div>

        <label className="mt-5 block">
          <span className="text-[13px] font-semibold text-[#53596D]">
            수정 수량
          </span>
          <input
            type="text"
            inputMode="numeric"
            value={quantityInput}
            onChange={(event) =>
              onQuantityChange(event.target.value.replace(/[^\d]/g, ""))
            }
            placeholder="수량 입력"
            className="mt-2 h-[52px] w-full rounded-[18px] border border-[#E3E7F0] px-4 text-[16px] font-semibold text-[#171C31] outline-none transition focus:border-primary"
            disabled={isSubmitting}
          />
        </label>

        <label className="mt-4 block">
          <span className="text-[13px] font-semibold text-[#53596D]">
            수정 지정가
          </span>
          <input
            type="text"
            inputMode="numeric"
            value={priceInput}
            onChange={(event) =>
              onPriceChange(event.target.value.replace(/[^\d]/g, ""))
            }
            placeholder="지정가 입력"
            className="mt-2 h-[52px] w-full rounded-[18px] border border-[#E3E7F0] px-4 text-[16px] font-semibold text-[#171C31] outline-none transition focus:border-primary"
            disabled={isSubmitting}
          />
        </label>

        {errorMessage ? (
          <div className="mt-4 rounded-[18px] border border-[#F2D8D7] bg-[#FFF7F7] px-4 py-3 text-[13px] font-medium text-[#D95F59]">
            {errorMessage}
          </div>
        ) : null}

        <div className="mt-6 flex gap-3">
          <Button
            type="button"
            width="full"
            variant="secondary"
            onClick={onClose}
            className="h-[48px] rounded-full"
            disabled={isSubmitting}
          >
            취소
          </Button>
          <Button
            type="submit"
            width="full"
            className="h-[48px] rounded-full"
            disabled={isSubmitting || !quantityInput.trim() || !priceInput.trim()}
          >
            {isSubmitting ? "수정 중..." : "주문 수정"}
          </Button>
        </div>
      </form>
    </div>
  );
}

const OrdersPage = () => {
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
  const [actionLoadingOrderId, setActionLoadingOrderId] = useState<
    number | null
  >(null);
  const [feedbackMessage, setFeedbackMessage] = useState<FeedbackMessage | null>(
    null,
  );
  const [editingOrder, setEditingOrder] = useState<OrderRow | null>(null);
  const [editQuantityInput, setEditQuantityInput] = useState("");
  const [editPriceInput, setEditPriceInput] = useState("");
  const [editModalError, setEditModalError] = useState<string | null>(null);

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

  const openEditPendingOrderModal = (order: OrderRow) => {
    setEditingOrder(order);
    setEditQuantityInput(String(order.quantity));
    setEditPriceInput(
      order.requestedPrice != null ? String(order.requestedPrice) : "",
    );
    setEditModalError(null);
    setFeedbackMessage(null);
  };

  const resetEditPendingOrderModal = () => {
    setEditingOrder(null);
    setEditQuantityInput("");
    setEditPriceInput("");
    setEditModalError(null);
  };

  const closeEditPendingOrderModal = () => {
    if (editingOrder && actionLoadingOrderId === editingOrder.orderId) {
      return;
    }

    resetEditPendingOrderModal();
  };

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

  const handleEditPendingOrder = async () => {
    if (!editingOrder) {
      return;
    }

    const quantity = Number(editQuantityInput.trim());
    if (!Number.isFinite(quantity) || quantity <= 0) {
      setEditModalError("수량은 1주 이상으로 입력해 주세요.");
      return;
    }

    const price = Number(editPriceInput.trim());
    if (!Number.isFinite(price) || price <= 0) {
      setEditModalError("지정가는 1원 이상으로 입력해 주세요.");
      return;
    }

    try {
      setActionLoadingOrderId(editingOrder.orderId);
      setEditModalError(null);
      setFeedbackMessage(null);

      const updated = await updateOrder(editingOrder.orderId, {
        quantity,
        price,
      });
      const filledImmediately = updated.status === "FILLED";
      resetEditPendingOrderModal();
      setFeedbackMessage({
        type: "success",
        text: filledImmediately
          ? "주문 수정 후 즉시 체결되었습니다."
          : "미체결 주문이 수정되었습니다.",
      });
      await loadOrders();
    } catch (error: unknown) {
      setEditModalError(
        typeof error === "object" &&
          error !== null &&
          "response" in error &&
          typeof (error as { response?: unknown }).response === "object" &&
          (error as { response?: { data?: { message?: string } } }).response
            ?.data?.message
          ? (error as { response: { data: { message: string } } }).response.data
              .message
          : "주문 수정에 실패했습니다.",
      );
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
      setFeedbackMessage({
        type: "success",
        text: result.message || "주문이 취소되었습니다.",
      });
      await loadOrders();
    } catch (error: unknown) {
      const message =
        typeof error === "object" &&
        error !== null &&
        "response" in error &&
        typeof (error as { response?: unknown }).response === "object" &&
        (error as { response?: { data?: { message?: string } } }).response?.data
          ?.message
          ? (error as { response: { data: { message: string } } }).response.data
              .message
          : "주문 취소에 실패했습니다.";

      setFeedbackMessage({
        type: "error",
        text: message,
      });
    } finally {
      setActionLoadingOrderId(null);
    }
  };

  return (
    <div className="min-h-[calc(100vh-74px)] bg-white">
      <Header
        backgroundClass="bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/65"
        showBackButton={false}
        title="주문 내역"
      />

      <main className="pb-8 pt-14">
        <div className="sticky top-14 z-30 bg-white">
          <InvestTopTabs activeTab="orders" />
        </div>

        <div className="sticky top-[106px] z-20 border-b border-[#E5E7EF] bg-white">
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

        {feedbackMessage ? (
          <div
            className={cx(
              "mx-3 mb-3 rounded-[18px] border px-4 py-3 text-[13px] font-semibold",
              feedbackMessage.type === "success"
                ? "border-[#D6ECD6] bg-[#F5FFF5] text-[#4B8F55]"
                : "border-[#F2D8D7] bg-[#FFF7F7] text-[#D95F59]",
            )}
          >
            {feedbackMessage.text}
          </div>
        ) : null}

        {activeStatus === "pending" ? (
          <OrderRows
            key="pending"
            variant="pending"
            onOpenStockSearch={() => setIsSearchModalOpen(true)}
            onClearSearchFilter={() => setSearchFilter(null)}
            searchFilter={searchFilter}
            rows={filteredPendingRows}
            loading={pendingLoading}
            error={pendingError}
            periodFilter={periodFilter}
            sideFilter={sideFilter}
            onChangePeriodFilter={setPeriodFilter}
            onChangeSideFilter={setSideFilter}
            actionLoadingOrderId={actionLoadingOrderId}
            onEditPendingOrder={openEditPendingOrderModal}
            onCancelPendingOrder={handleCancelPendingOrder}
          />
        ) : (
          <OrderRows
            key="filled"
            variant="filled"
            onOpenStockSearch={() => setIsSearchModalOpen(true)}
            onClearSearchFilter={() => setSearchFilter(null)}
            searchFilter={searchFilter}
            rows={filteredFilledRows}
            loading={filledLoading}
            error={filledError}
            periodFilter={periodFilter}
            sideFilter={sideFilter}
            onChangePeriodFilter={setPeriodFilter}
            onChangeSideFilter={setSideFilter}
            actionLoadingOrderId={actionLoadingOrderId}
            onEditPendingOrder={openEditPendingOrderModal}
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

      <EditPendingOrderModal
        order={editingOrder}
        quantityInput={editQuantityInput}
        priceInput={editPriceInput}
        errorMessage={editModalError}
        isSubmitting={editingOrder?.orderId === actionLoadingOrderId}
        onQuantityChange={setEditQuantityInput}
        onPriceChange={setEditPriceInput}
        onClose={closeEditPendingOrderModal}
        onSubmit={() => {
          void handleEditPendingOrder();
        }}
      />
    </div>
  );
};

export default OrdersPage;
