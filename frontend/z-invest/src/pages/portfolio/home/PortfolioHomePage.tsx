import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getPortfolioDashboard, type PortfolioDashboardResponse } from "@/shared/api/portfolio";
import { getMyProfile } from "@/shared/api/profile";

type ChartRange = "1일" | "1주" | "1달";

type AllocationItem = {
  label: string;
  percent: number;
  color: string;
};

type DonutSegment = AllocationItem & {
  dashArray: string;
  dashOffset: number;
};

const currencyFormatter = new Intl.NumberFormat("ko-KR", {
  style: "currency",
  currency: "KRW",
  maximumFractionDigits: 0,
});

const chartRanges: Array<{ label: ChartRange; apiLabel: "1D" | "1W" | "1M" }> = [
  { label: "1일", apiLabel: "1D" },
  { label: "1주", apiLabel: "1W" },
  { label: "1달", apiLabel: "1M" },
];

const DONUT_RADIUS = 42;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

function formatCurrency(value: number) {
  return currencyFormatter.format(value);
}

function formatSignedAmount(value: number) {
  const sign = value > 0 ? "+" : value < 0 ? "-" : "";
  return `${sign}${Math.abs(value).toLocaleString()}`;
}

function formatSignedCurrency(value: number) {
  return formatSignedAmount(value);
}

function formatSignedRate(value: number) {
  const sign = value > 0 ? "+" : value < 0 ? "-" : "";
  return `${sign}${Math.abs(value).toFixed(2)}%`;
}

function estimateProfitLoss(evaluationAmount: number, profitRate: number) {
  const denominator = 1 + profitRate / 100;

  if (!Number.isFinite(denominator) || Math.abs(denominator) < 1e-9) {
    return 0;
  }

  const purchaseAmount = evaluationAmount / denominator;
  return Math.round(evaluationAmount - purchaseAmount);
}

function getProfitTextClass(value: number) {
  if (value > 0) return "text-red";
  if (value < 0) return "text-blue";
  return "text-slate-900";
}

function formatCompactCurrency(value: number) {
  if (Math.abs(value) >= 100_000_000) {
    return `${(value / 100_000_000).toFixed(1)}억`;
  }

  if (Math.abs(value) >= 10_000) {
    return `${Math.round(value / 10_000).toLocaleString()}만`;
  }

  return value.toLocaleString();
}

function getAllocationLabel(label: string) {
  if (label === "STOCK") return "주식";
  if (label === "CASH") return "예수금";
  if (label === "ETF") return "ETF";
  return label;
}

function getAllocationColor(label: string) {
  if (label === "STOCK") return "#4137E5";
  if (label === "CASH") return "#6285FF";
  if (label === "ETF") return "#D9A64B";
  return "#94A3B8";
}

function buildDonutSegments(items: AllocationItem[]): DonutSegment[] {
  let accumulatedPercent = 0;

  return items.map((item) => {
    const dashLength = (item.percent / 100) * DONUT_CIRCUMFERENCE;
    const segment: DonutSegment = {
      ...item,
      dashArray: `${dashLength} ${DONUT_CIRCUMFERENCE}`,
      dashOffset:
        DONUT_CIRCUMFERENCE - (accumulatedPercent / 100) * DONUT_CIRCUMFERENCE,
    };

    accumulatedPercent += item.percent;
    return segment;
  });
}

function normalizePercent(value: number) {
  return Math.max(0, Math.min(100, value));
}

function getAvatarLabel(value: string) {
  return value.trim().charAt(0) || "?";
}

function getAvatarTone(seed: string) {
  const hash = seed
    .split("")
    .reduce((acc, char) => acc + char.charCodeAt(0), 0);

  switch (hash % 5) {
    case 0:
      return "bg-slate-100 text-slate-500";
    case 1:
      return "bg-indigo-50 text-indigo-500";
    case 2:
      return "bg-orange-50 text-orange-500";
    case 3:
      return "bg-violet-50 text-violet-500";
    default:
      return "bg-emerald-50 text-emerald-500";
  }
}

function getGroupStatusLabel(status: string) {
  if (status === "ACTIVE") return "운영중";
  if (status === "DISSOLVED") return "해산";
  return status;
}

function buildChartPath(values: number[]) {
  if (values.length === 0) {
    return "M0,22 L100,22";
  }

  if (values.length === 1) {
    return "M0,22 L100,22";
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  const points = values.map((value, index) => {
    const x = values.length === 1 ? 50 : (index / (values.length - 1)) * 100;
    const normalized = (value - min) / range;
    const y = 32 - normalized * 20;
    return `${x},${y}`;
  });

  return `M${points.join(" L")}`;
}

function BellIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M6.5 9.5a5.5 5.5 0 1 1 11 0c0 6 2 7 2 7h-15s2-1 2-7" />
      <path d="M10 19a2 2 0 0 0 4 0" />
    </svg>
  );
}

function TrendUpIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 16 9 11l3 3 7-7" />
      <path d="M14 7h5v5" />
    </svg>
  );
}

function SearchIcon() {
  return (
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
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
    </svg>
  );
}

function FilterIcon() {
  return (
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
}

const PortfolioHomePage = () => {
  const [selectedRange, setSelectedRange] = useState<ChartRange>("1일");
  const [currentGroupIndex, setCurrentGroupIndex] = useState(0);
  const [groupTouchStartX, setGroupTouchStartX] = useState<number | null>(null);
  const [isGroupTransitioning, setIsGroupTransitioning] = useState(false);
  const [dashboard, setDashboard] = useState<PortfolioDashboardResponse | null>(
    null,
  );
  const [userName, setUserName] = useState("회원님");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      const [dashboardResult, profileResult] = await Promise.allSettled([
        getPortfolioDashboard(),
        getMyProfile(),
      ]);

      if (!isMounted) return;

      if (dashboardResult.status === "fulfilled") {
        setDashboard(dashboardResult.value);
      } else {
        setError("포트폴리오 정보를 불러오지 못했습니다.");
      }

      if (profileResult.status === "fulfilled") {
        setUserName(profileResult.value.data.name || "회원님");
      }

      setLoading(false);
    };

    void load();

    return () => {
      isMounted = false;
    };
  }, []);

  const summary = dashboard?.summary ?? null;
  const allocationItems = useMemo(
    () =>
      (dashboard?.allocations ?? []).map((item) => ({
        label: getAllocationLabel(item.label),
        percent: normalizePercent(item.percent),
        color: getAllocationColor(item.label),
      })),
    [dashboard?.allocations],
  );
  const allocationSegments = useMemo(
    () => buildDonutSegments(allocationItems.filter((item) => item.percent > 0)),
    [allocationItems],
  );

  const groupCards = dashboard?.groupPortfolios ?? [];
  const topHoldings = dashboard?.topHoldings ?? [];
  const safeGroupIndex =
    groupCards.length === 0 ? 0 : Math.min(currentGroupIndex, groupCards.length - 1);

  const activeRangeMeta = chartRanges.find((range) => range.label === selectedRange);
  const activeRangeApiLabel = activeRangeMeta?.apiLabel ?? "1D";

  const activeChartPoints = useMemo(() => {
    const chartPoints = dashboard?.chartPoints ?? [];
    const pointMap = new Map(
      chartPoints.map((point) => [point.label.toUpperCase(), point]),
    );
    const currentAssetAmount = summary?.totalAssetAmount ?? 0;

    if (activeRangeApiLabel === "1D") {
      const dayPoint = pointMap.get("1D");
      return [
        {
          label: dayPoint?.label ?? "1D",
          assetAmount: dayPoint?.assetAmount ?? currentAssetAmount,
        },
        { label: "NOW", assetAmount: currentAssetAmount },
      ];
    }

    if (activeRangeApiLabel === "1W") {
      return ["1D", "1W"].map((label) => ({
        label,
        assetAmount: pointMap.get(label)?.assetAmount ?? currentAssetAmount,
      }));
    }

      return ["1D", "1W", "1M"].map((label) => ({
      label,
      assetAmount: pointMap.get(label)?.assetAmount ?? currentAssetAmount,
    }));
  }, [activeRangeApiLabel, dashboard?.chartPoints, summary?.totalAssetAmount]);

  const activeChartPath = useMemo(
    () => buildChartPath(activeChartPoints.map((point) => point.assetAmount)),
    [activeChartPoints],
  );

  const totalAssetAmount = summary?.totalAssetAmount ?? 0;
  const totalProfitLoss = summary?.totalProfitLoss ?? 0;
  const totalProfitRate = summary?.totalProfitRate ?? 0;
  const isPositiveProfit = totalProfitLoss >= 0;
  const totalProfitBadgeClass = isPositiveProfit ? "bg-secondary" : "bg-[#6A6FD9]";

  const handleGroupTouchStart = (e: React.TouchEvent) => {
    setGroupTouchStartX(e.targetTouches[0].clientX);
  };

  const handleGroupTouchEnd = (e: React.TouchEvent) => {
    if (groupCards.length <= 1) {
      setGroupTouchStartX(null);
      return;
    }

    const touchEnd = e.changedTouches[0].clientX;

    if (groupTouchStartX === null) return;

    const distance = groupTouchStartX - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (
      (isLeftSwipe && safeGroupIndex < groupCards.length - 1) ||
      (isRightSwipe && safeGroupIndex > 0)
    ) {
      setIsGroupTransitioning(true);
      window.setTimeout(() => {
        setCurrentGroupIndex((current) => {
          if (isLeftSwipe) {
            return Math.min(current + 1, groupCards.length - 1);
          }

          if (isRightSwipe) {
            return Math.max(current - 1, 0);
          }

          return current;
        });
        setIsGroupTransitioning(false);
      }, 150);
    }

    setGroupTouchStartX(null);
  };

  return (
    <section className="min-h-screen bg-[#F5F5F7] text-slate-900">
      <main className="mx-auto flex w-full max-w-[480px] flex-col px-4 pb-[calc(env(safe-area-inset-bottom,0px)+72px)] pt-[calc(env(safe-area-inset-top,0px)+56px)]">
        <header className="flex items-center justify-between pb-4 pt-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#7d7bef]/10 bg-[#7d7bef]/15 text-[14px] font-normal text-[#7d7bef]">
              {getAvatarLabel(userName)}
            </div>

            <div>
              <h1 className="text-[12px] font-normal text-slate-500">
                안녕하세요
              </h1>
              <p className="text-[16px] font-normal">{userName}</p>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              className="rounded-full p-2 text-slate-600 transition-colors hover:bg-slate-100"
              aria-label="알림"
            >
              <BellIcon />
            </button>
          </div>
        </header>

        <section className="px-0 py-6 text-center">
          <p className="mb-2 text-[13px] font-normal text-slate-400">총 자산</p>
          <h2 className="mb-3 text-[38px] font-bold tracking-tight text-[#7C78E8]">
            {loading ? "-" : formatCurrency(totalAssetAmount)}
          </h2>

          <div
            className={`inline-flex items-center gap-1 rounded-full px-4 py-2 text-[13px] font-normal text-white ${totalProfitBadgeClass}`}
          >
            <TrendUpIcon className={isPositiveProfit ? "h-3.5 w-3.5" : "h-3.5 w-3.5 rotate-180"} />
            {loading
              ? "-"
              : `${formatSignedAmount(totalProfitLoss)} (${formatSignedRate(
                  totalProfitRate,
                )})`}
            <span className="ml-1 text-[10px] font-normal text-white/80">
              평가금
            </span>
          </div>
        </section>

        <section className="px-0 py-2">
          <div className="rounded-[28px] border border-slate-200 bg-slate-50 p-5 shadow-[0_8px_20px_rgba(15,23,42,0.03)]">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-[18px] font-normal">수익률 분석</h3>
              <div className="flex rounded-full bg-slate-200 p-1 text-[13px]">
                {chartRanges.map((range) => {
                  const isActive = range.label === selectedRange;

                  return (
                    <button
                      key={range.label}
                      type="button"
                      onClick={() => setSelectedRange(range.label)}
                      className={`rounded-full px-3 py-1 font-normal transition-colors ${
                        isActive
                          ? "bg-white font-normal text-slate-900 shadow-sm"
                          : "text-slate-500"
                      }`}
                      aria-label={`${range.label} 수익률 보기`}
                      aria-pressed={isActive}
                    >
                      {range.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {error ? (
              <div className="flex h-22 items-center justify-center text-[13px] text-slate-400">
                차트 데이터를 불러오지 못했습니다.
              </div>
            ) : (
              <>
                <div className="relative mb-4 h-22 w-full">
                  <svg
                    className="h-full w-full"
                    preserveAspectRatio="none"
                    viewBox="0 0 100 40"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient
                        id="portfolio-chart-gradient"
                        x1="0"
                        x2="0"
                        y1="0"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#2DC98E" />
                        <stop offset="100%" stopColor="transparent" />
                      </linearGradient>
                    </defs>
                    <path
                      d={activeChartPath}
                      fill="none"
                      stroke="#2DC98E"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <path
                      d={`${activeChartPath} V40 H0 Z`}
                      fill="url(#portfolio-chart-gradient)"
                      opacity="0.2"
                    />
                  </svg>
                </div>

                <div className="flex justify-between px-1 text-[10px] font-normal tracking-wider text-slate-400">
                  {activeChartPoints.map((point) => (
                    <span key={`${selectedRange}-${point.label}`}>{point.label}</span>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>

        <section className="py-6">
          <div className="mb-4 flex items-center justify-between px-1">
            <h3 className="text-[18px] font-normal tracking-[-0.03em] text-slate-900">
              나의 모임 포트폴리오
            </h3>
            <button
              type="button"
              className="text-[13px] font-normal text-[#7C78E8]"
              aria-label="모임 포트폴리오 전체보기"
            >
              전체보기
            </button>
          </div>

          {groupCards.length === 0 ? (
            <div className="rounded-[28px] border border-slate-100 bg-white px-5 py-10 text-center text-[14px] font-normal text-slate-400 shadow-[0_10px_22px_rgba(51,65,85,0.06)]">
              참여 중인 모임 포트폴리오가 없습니다.
            </div>
          ) : (
            <>
              <div
                className="relative h-[180px]"
                style={{
                  overflow: "hidden",
                  touchAction: "pan-y",
                }}
                onTouchStart={handleGroupTouchStart}
                onTouchEnd={handleGroupTouchEnd}
              >
                <div
                  className="flex transition-all duration-300"
                  style={{
                    transform: `translateX(-${safeGroupIndex * 220}px)`,
                    opacity: isGroupTransitioning ? 0.5 : 1,
                  }}
                >
                  {groupCards.map((card, index) => {
                    const isFeatured = index === 0;
                    const extraMembers =
                      card.memberCount > 1 ? `+${card.memberCount - 1}` : undefined;

                    return (
                      <Link
                        key={card.groupId}
                        to={`/portfolio/group?groupId=${card.groupId}`}
                        aria-label={`${card.groupName} 포트폴리오 상세 보기`}
                        className="block shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7C78E8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F5F7]"
                        style={{ width: 200, height: 160, marginRight: 16 }}
                      >
                        <article
                          className={`relative overflow-hidden rounded-[28px] border shadow-[0_10px_22px_rgba(51,65,85,0.06)] transition-transform duration-200 hover:-translate-y-0.5 ${
                            isFeatured
                              ? "border-[#7C78E8]/10 bg-[linear-gradient(135deg,#7C78E8_0%,#5F58D8_100%)] px-5 py-5 text-white"
                              : "border-slate-100 bg-white px-5 py-5 text-slate-900"
                          }`}
                        >
                          {isFeatured ? (
                            <>
                              <div
                                aria-hidden="true"
                                className="absolute right-[-18px] top-[-10px] h-24 w-24 rounded-[28px] border border-white/10 bg-white/5 rotate-45"
                              />
                              <div
                                aria-hidden="true"
                                className="absolute right-[28px] top-[28px] h-14 w-14 rounded-[18px] border border-white/10 bg-white/5 rotate-45"
                              />
                            </>
                          ) : null}

                          <div className="relative flex items-start justify-between gap-3">
                            <div className="flex items-center">
                              <div
                                className={`flex h-10 w-10 items-center justify-center rounded-full border-2 text-[12px] font-normal ${
                                  isFeatured
                                    ? "border-white/40 bg-white/90 text-[#4B4F66]"
                                    : "border-slate-100 bg-slate-100 text-slate-500"
                                }`}
                              >
                                {getAvatarLabel(card.groupName)}
                              </div>

                              {extraMembers ? (
                                <div
                                  className={`-ml-2 flex h-10 min-w-[40px] items-center justify-center rounded-full border-2 px-2 text-[12px] font-normal ${
                                    isFeatured
                                      ? "border-white/0 bg-white/18 text-white"
                                      : "border-slate-100 bg-slate-100 text-slate-500"
                                  }`}
                                >
                                  {extraMembers}
                                </div>
                              ) : null}
                            </div>

                            {!isFeatured ? (
                              <span className="rounded-full bg-[#F2F0FF] px-2.5 py-1 text-[12px] font-normal text-[#8F89E9]">
                                {getGroupStatusLabel(card.status)}
                              </span>
                            ) : null}
                          </div>

                          <div className="relative mt-6">
                            <h4
                              className={`text-[18px] font-normal leading-[1.45] tracking-[-0.04em] ${
                                isFeatured ? "text-white" : "text-slate-900"
                              }`}
                            >
                              {card.groupName}
                            </h4>

                            <div
                              className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[13px] font-normal ${
                                isFeatured
                                  ? "bg-[#9A95F3] text-white"
                                  : "bg-secondary text-white"
                              }`}
                            >
                              {!isFeatured ? (
                                <TrendUpIcon className="h-3 w-3" />
                              ) : null}
                              <span>{`잔액 ${formatCompactCurrency(card.cashBalance)}`}</span>
                            </div>
                          </div>
                        </article>
                      </Link>
                    );
                  })}
                </div>
              </div>

              {groupCards.length > 1 ? (
                <div className="mt-4 flex items-center justify-center gap-2">
                  {groupCards.map((card, index) => (
                    <button
                      key={`${card.groupId}-indicator`}
                      type="button"
                      onClick={() => setCurrentGroupIndex(index)}
                      className={`rounded-full transition-all duration-200 focus:outline-none ${
                        index === safeGroupIndex
                          ? "h-2 w-5 bg-primary"
                          : "h-2 w-2 bg-[#D8D5F8]"
                      }`}
                      aria-label={`그룹 ${index + 1}로 이동`}
                      aria-pressed={index === safeGroupIndex}
                    />
                  ))}
                </div>
              ) : null}
            </>
          )}
        </section>

        <section className="pb-6">
          <h3 className="px-1 text-[18px] font-normal tracking-[-0.03em] text-slate-900">
            자산 구성 비중
          </h3>

          <article className="mt-4 rounded-[28px] border border-slate-100 bg-white px-5 py-5 shadow-[0_10px_24px_rgba(51,65,85,0.05)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[13px] font-normal text-slate-400">
                  총자산(Current)
                </p>
                <p className="mt-1 text-[20px] font-normal tracking-[-0.03em] text-slate-900">
                  {loading ? "-" : formatCurrency(summary?.totalAssetAmount ?? 0)}
                </p>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-[13px] font-normal text-white ${
                  totalProfitRate >= 0 ? "bg-secondary" : "bg-[#6A6FD9]"
                }`}
              >
                {loading ? "-" : formatSignedRate(summary?.totalProfitRate ?? 0)}
              </span>
            </div>

            <div className="mt-5 flex items-center gap-5">
              <div className="relative flex h-[116px] w-[116px] items-center justify-center">
                <svg
                  viewBox="0 0 120 120"
                  className="h-full w-full -rotate-90"
                  aria-label="자산 구성 도넛 차트"
                  role="img"
                >
                  <circle
                    cx="60"
                    cy="60"
                    r={DONUT_RADIUS}
                    fill="none"
                    stroke="#EDF1F7"
                    strokeWidth="18"
                  />
                  {allocationSegments.map((segment) => (
                    <circle
                      key={segment.label}
                      cx="60"
                      cy="60"
                      r={DONUT_RADIUS}
                      fill="none"
                      stroke={segment.color}
                      strokeWidth="18"
                      strokeLinecap="butt"
                      strokeDasharray={segment.dashArray}
                      strokeDashoffset={segment.dashOffset}
                    />
                  ))}
                </svg>
                <div className="absolute h-[54px] w-[54px] rounded-full bg-white" />
              </div>

              <div className="flex-1 space-y-3">
                {allocationItems.length === 0 ? (
                  <p className="text-[14px] font-normal text-slate-400">
                    구성 데이터가 없습니다.
                  </p>
                ) : (
                  allocationItems.map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: item.color }}
                          aria-hidden="true"
                        />
                        <span className="text-[14px] font-normal text-slate-500">
                          {item.label}
                        </span>
                      </div>

                      <span className="text-[14px] font-normal text-slate-700">
                        {item.percent.toFixed(1)}%
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </article>
        </section>

        <section className="pb-6">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-[18px] font-normal tracking-[-0.03em] text-slate-900">
              보유 종목
            </h3>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="종목 검색"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-100 bg-white text-slate-400 shadow-[0_8px_16px_rgba(51,65,85,0.04)]"
              >
                <SearchIcon />
              </button>
              <button
                type="button"
                aria-label="종목 필터"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-100 bg-white text-slate-400 shadow-[0_8px_16px_rgba(51,65,85,0.04)]"
              >
                <FilterIcon />
              </button>
            </div>
          </div>

          <div className="mt-3 space-y-3">
            {topHoldings.length === 0 ? (
              <article className="rounded-[24px] border border-slate-100 bg-white px-4 py-8 text-center text-[14px] font-normal text-slate-400 shadow-[0_6px_18px_rgba(51,65,85,0.04)]">
                보유 종목이 없습니다.
              </article>
            ) : (
              topHoldings.map((holding) => {
                const profitLoss = estimateProfitLoss(
                  holding.evaluationAmount,
                  holding.profitRate,
                );
                const profitTextClassName = getProfitTextClass(profitLoss);

                return (
                  <Link
                    key={holding.stockCode}
                    to={`/stock/${holding.stockCode}`}
                    aria-label={`${holding.stockName} 종목 상세 보기`}
                    className="block rounded-[24px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7C78E8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F5F7]"
                  >
                    <article className="flex items-center justify-between rounded-[24px] border border-slate-100 bg-white px-4 py-3.5 shadow-[0_6px_18px_rgba(51,65,85,0.04)] transition-colors hover:bg-slate-50">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-12 w-12 items-center justify-center rounded-full text-[16px] font-normal ${getAvatarTone(
                            holding.stockCode,
                          )}`}
                        >
                          {getAvatarLabel(holding.stockName)}
                        </div>

                        <div>
                          <p className="text-[16px] font-normal tracking-[-0.03em] text-slate-900">
                            {holding.stockName}
                          </p>
                          <p className="mt-0.5 text-[12px] font-normal text-slate-400">
                            {`${holding.quantity.toLocaleString()}주 보유`}
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="text-[16px] font-normal tracking-[-0.03em] text-slate-900">
                          {holding.evaluationAmount.toLocaleString()}
                        </p>
                        <p
                          className={`mt-0.5 text-[13px] font-normal ${profitTextClassName}`}
                        >
                          {`${formatSignedCurrency(profitLoss)}(${formatSignedRate(holding.profitRate)})`}
                        </p>
                      </div>
                    </article>
                  </Link>
                );
              })
            )}
          </div>
        </section>
      </main>
    </section>
  );
};

export default PortfolioHomePage;
