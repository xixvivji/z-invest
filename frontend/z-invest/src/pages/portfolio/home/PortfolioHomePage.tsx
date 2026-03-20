import { useState } from "react";
import { Link } from "react-router-dom";

type ChartRange = "1일" | "1주" | "1달";

type GroupCard = {
  id: string;
  variant: "featured" | "compact";
  title: string;
  badge: string;
  members: string[];
  extraMembers?: string;
  category?: string;
};

type AllocationItem = {
  label: string;
  percent: number;
  color: string;
};

type HoldingItem = {
  id: string;
  name: string;
  holdingInfo: string;
  amount: number;
  change: string;
  changeTone: "positive" | "negative";
  iconLabel: string;
  iconClassName: string;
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

const chartRanges: ChartRange[] = ["1일", "1주", "1달"];

const chartPaths: Record<ChartRange, string> = {
  "1일": "M0,35 Q10,32 20,38 T40,25 T60,20 T80,10 T100,5",
  "1주": "M0,34 Q12,28 20,30 T40,22 T60,18 T80,12 T100,9",
  "1달": "M0,36 Q12,34 20,30 T40,24 T60,16 T80,12 T100,7",
};

const groupCards: GroupCard[] = [
  {
    id: "jeju-trip",
    variant: "featured",
    title: "제주도 푸른밤 여행 🍊",
    badge: "+15.4% 수익중",
    members: ["민", "수"],
    extraMembers: "+5",
  },
  {
    id: "monthly-dividend",
    variant: "compact",
    title: "월 10만원 배당받기",
    badge: "+4.2%",
    members: ["배"],
    extraMembers: "+12",
    category: "배당주",
  },
];

const allocationItems: AllocationItem[] = [
  { label: "주식", percent: 60, color: "#4137E5" },
  { label: "현금", percent: 30, color: "#6285FF" },
  { label: "ETF", percent: 10, color: "#D9A64B" },
];

const holdings: HoldingItem[] = [
  {
    id: "samsung",
    name: "삼성전자",
    holdingInfo: "12.5주 보유",
    amount: 2845000,
    change: "+2.4%",
    changeTone: "positive",
    iconLabel: "◉",
    iconClassName: "bg-slate-100 text-slate-500",
  },
  {
    id: "tesla",
    name: "테슬라 (TSLA)",
    holdingInfo: "8.2주 보유",
    amount: 1920000,
    change: "-1.2%",
    changeTone: "negative",
    iconLabel: "T",
    iconClassName: "bg-indigo-50 text-indigo-500",
  },
  {
    id: "bitcoin",
    name: "비트코인 (BTC)",
    holdingInfo: "0.052 BTC",
    amount: 3150000,
    change: "+5.8%",
    changeTone: "positive",
    iconLabel: "₿",
    iconClassName: "bg-orange-50 text-orange-500",
  },
  {
    id: "spy",
    name: "S&P 500ETF",
    holdingInfo: "20주 보유",
    amount: 4535000,
    change: "+0.4%",
    changeTone: "positive",
    iconLabel: "▣",
    iconClassName: "bg-indigo-50 text-indigo-500",
  },
];

const DONUT_RADIUS = 42;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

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

const allocationSegments = buildDonutSegments(allocationItems);

function formatCurrency(value: number) {
  return currencyFormatter.format(value);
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

// 슬라이드 효과 관련 상태
const PortfolioHomePage = () => {
  const [selectedRange, setSelectedRange] = useState<ChartRange>("1일");
  const activeChartPath = chartPaths[selectedRange];
  const [currentGroupIndex, setCurrentGroupIndex] = useState(0);
  const [groupTouchStartX, setGroupTouchStartX] = useState<number | null>(null);
  const [isGroupTransitioning, setIsGroupTransitioning] = useState(false);

  const handleGroupTouchStart = (e: React.TouchEvent) => {
    setGroupTouchStartX(e.targetTouches[0].clientX);
  };

  const handleGroupTouchEnd = (e: React.TouchEvent) => {
    handleGroupSwipe(e.changedTouches[0].clientX);
  };

  const handleGroupSwipe = (touchEnd: number | null) => {
    if (groupTouchStartX === null || touchEnd === null) return;
    const distance = groupTouchStartX - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (
      (isLeftSwipe && currentGroupIndex < groupCards.length - 1) ||
      (isRightSwipe && currentGroupIndex > 0)
    ) {
      setIsGroupTransitioning(true);
      setTimeout(() => {
        if (isLeftSwipe && currentGroupIndex < groupCards.length - 1) {
          setCurrentGroupIndex(currentGroupIndex + 1);
        }
        if (isRightSwipe && currentGroupIndex > 0) {
          setCurrentGroupIndex(currentGroupIndex - 1);
        }
        setIsGroupTransitioning(false);
      }, 150);
    }
    setGroupTouchStartX(null);
  };

  const handleGroupDotClick = (index: number) => {
    if (index !== currentGroupIndex) {
      setIsGroupTransitioning(true);
      setTimeout(() => {
        setCurrentGroupIndex(index);
        setIsGroupTransitioning(false);
      }, 150);
    }
  };

  return (
    <section className="min-h-screen bg-[#F5F5F7] text-slate-900">
      <main className="mx-auto flex w-full max-w-[480px] flex-col px-4 pb-[calc(env(safe-area-inset-bottom,0px)+72px)] pt-[calc(env(safe-area-inset-top,0px)+56px)]">
        <header className="flex items-center justify-between pb-4 pt-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#7d7bef]/10 bg-[#7d7bef]/15 text-[14px] font-normal text-[#7d7bef]">
              지
            </div>

            <div>
              <h1 className="text-[12px] font-normal text-slate-500">
                안녕하세요,
              </h1>
              <p className="text-[16px] font-normal">지민님</p>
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
            {formatCurrency(12450000)}
          </h2>

          <div className="inline-flex items-center gap-1 rounded-full bg-secondary px-4 py-2 text-[13px] font-normal text-white">
            <TrendUpIcon />
            +₩145,000 (1.2%)
            <span className="ml-1 text-[10px] font-normal text-white/80">
              오늘
            </span>
          </div>
        </section>

        <section className="px-0 py-2">
          <div className="rounded-[28px] border border-slate-200 bg-slate-50 p-5 shadow-[0_8px_20px_rgba(15,23,42,0.03)]">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-[18px] font-normal">수익률 분석</h3>
              <div className="flex rounded-full bg-slate-200 p-1 text-[13px]">
                {chartRanges.map((range) => {
                  const isActive = range === selectedRange;

                  return (
                    <button
                      key={range}
                      type="button"
                      onClick={() => setSelectedRange(range)}
                      className={`rounded-full px-3 py-1 font-normal transition-colors ${
                        isActive
                          ? "bg-white font-normal text-slate-900 shadow-sm"
                          : "text-slate-500"
                      }`}
                      aria-label={`${range} 수익률 보기`}
                      aria-pressed={isActive}
                    >
                      {range}
                    </button>
                  );
                })}
              </div>
            </div>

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
              {["월", "화", "수", "목", "금"].map((day) => (
                <span key={day}>{day}</span>
              ))}
            </div>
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
                transform: `translateX(-${currentGroupIndex * 220}px)`,
                opacity: isGroupTransitioning ? 0.5 : 1,
              }}
            >
              {groupCards.map((card) => {
                const isFeatured = card.variant === "featured";
                return (
                  <Link
                    key={card.id}
                    to="/portfolio/group"
                    aria-label={`${card.title} 포트폴리오 상세 보기`}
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
                          {card.members.map((member, index) => (
                            <div
                              key={`${card.id}-${member}`}
                              className={`flex h-10 w-10 items-center justify-center rounded-full border-2 text-[12px] font-normal ${
                                index === 0 ? "" : "-ml-2"
                              } ${
                                isFeatured
                                  ? "border-white/40 bg-white/90 text-[#4B4F66]"
                                  : "border-slate-100 bg-slate-100 text-slate-500"
                              }`}
                            >
                              {member}
                            </div>
                          ))}

                          {card.extraMembers ? (
                            <div
                              className={`-ml-2 flex h-10 min-w-[40px] items-center justify-center rounded-full border-2 px-2 text-[12px] font-normal ${
                                isFeatured
                                  ? "border-white/0 bg-white/18 text-white"
                                  : "border-slate-100 bg-slate-100 text-slate-500"
                              }`}
                            >
                              {card.extraMembers}
                            </div>
                          ) : null}
                        </div>

                        {!isFeatured && card.category ? (
                          <span className="rounded-full bg-[#F2F0FF] px-2.5 py-1 text-[12px] font-normal text-[#8F89E9]">
                            {card.category}
                          </span>
                        ) : null}
                      </div>

                      <div className="relative mt-6">
                        <h4
                          className={`text-[18px] font-normal leading-[1.45] tracking-[-0.04em] ${
                            isFeatured ? "text-white" : "text-slate-900"
                          }`}
                        >
                          {card.title}
                        </h4>

                        <div
                          className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[13px] font-normal ${
                            isFeatured
                              ? "bg-[#9A95F3] text-white"
                              : card.id === "monthly-dividend"
                                ? "bg-secondary text-white"
                                : "bg-[#EEF7E6] text-[#67B357]"
                          }`}
                        >
                          {!isFeatured ? (
                            <TrendUpIcon className="h-3 w-3" />
                          ) : null}
                          <span>{card.badge}</span>
                        </div>
                      </div>
                    </article>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-center gap-2">
            {groupCards.map((card, index) => (
              <button
                key={`${card.id}-indicator`}
                type="button"
                onClick={() => handleGroupDotClick(index)}
                className={`rounded-full transition-all duration-200 focus:outline-none ${
                  index === currentGroupIndex
                    ? "h-2 w-5 bg-primary"
                    : "h-2 w-2 bg-[#D8D5F8]"
                }`}
                aria-label={`그룹 ${index + 1}로 이동`}
                aria-pressed={index === currentGroupIndex}
              />
            ))}
          </div>
        </section>

        <section className="pb-6">
          <h3 className="px-1 text-[18px] font-normal tracking-[-0.03em] text-slate-900">
            자산 구성 비중
          </h3>

          <article className="mt-4 rounded-[28px] border border-slate-100 bg-white px-5 py-5 shadow-[0_10px_24px_rgba(51,65,85,0.05)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[13px] font-normal text-slate-400">
                  총자산 (Current)
                </p>
                <p className="mt-1 text-[20px] font-normal tracking-[-0.03em] text-slate-900">
                  {formatCurrency(12500000)}
                </p>
              </div>

              <span className="rounded-full bg-secondary px-3 py-1 text-[13px] font-normal text-white">
                +5.2%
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
                {allocationItems.map((item) => (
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
                      {item.percent}%
                    </span>
                  </div>
                ))}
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
            {holdings.map((holding) => (
              <article
                key={holding.id}
                className="flex items-center justify-between rounded-[24px] border border-slate-100 bg-white px-4 py-3.5 shadow-[0_6px_18px_rgba(51,65,85,0.04)]"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-full text-[16px] font-normal ${holding.iconClassName}`}
                  >
                    {holding.iconLabel}
                  </div>

                  <div>
                    <p className="text-[16px] font-normal tracking-[-0.03em] text-slate-900">
                      {holding.name}
                    </p>
                    <p className="mt-0.5 text-[12px] font-normal text-slate-400">
                      {holding.holdingInfo}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-[16px] font-normal tracking-[-0.03em] text-slate-900">
                    {formatCurrency(holding.amount)}
                  </p>
                  <p
                    className={`mt-0.5 text-[13px] font-normal ${
                      holding.changeTone === "positive"
                        ? "text-red"
                        : "text-secondary"
                    }`}
                  >
                    {holding.change}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </section>
  );
};

export default PortfolioHomePage;
