import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getGroupHome, type GroupHomeMember } from "@/shared/api/group_account";
import {
  getPortfolioDashboard,
  type PortfolioDashboardResponse,
} from "@/shared/api/portfolio";
import { getMyProfile } from "@/shared/api/profile";
import NotificationBell from "@/widgets/notification-bell/NotificationBell";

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

const DONUT_RADIUS = 42;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;
const GROUP_PORTFOLIO_CARD_WIDTH = 312;
const GROUP_PORTFOLIO_CARD_GAP = 16;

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
      dashArray: `${dashLength} ${DONUT_CIRCUMFERENCE - dashLength}`,
      dashOffset: -(accumulatedPercent / 100) * DONUT_CIRCUMFERENCE,
    };

    accumulatedPercent += item.percent;
    return segment;
  });
}

function normalizePercent(value: number) {
  return Math.max(0, Math.min(100, value));
}

function getAvatarLabel(value: string | null | undefined) {
  return (value ?? "").trim().charAt(0) || "?";
}

function getAvatarTone(seed: string | null | undefined) {
  const hash = (seed ?? "")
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

function withHonorific(name: string) {
  const normalized = name.trim() || "\uC0AC\uC6A9\uC790";
  return normalized.endsWith("\uB2D8") ? normalized : `${normalized}\uB2D8`;
}

function getGroupStatusLabel(status: string) {
  if (status === "ACTIVE") return "운영중";
  if (status === "DISSOLVED") return "해산";
  return status;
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

const PortfolioHomePage = () => {
  const [currentGroupIndex, setCurrentGroupIndex] = useState(0);
  const [groupTouchStartX, setGroupTouchStartX] = useState<number | null>(null);
  const [isGroupTransitioning, setIsGroupTransitioning] = useState(false);
  const [dashboard, setDashboard] = useState<PortfolioDashboardResponse | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [profileName, setProfileName] = useState("\uC0AC\uC6A9\uC790");
  const [profileImageUrl, setProfileImageUrl] = useState<string | null>(null);
  const [profileUserKey, setProfileUserKey] = useState<string | null>(null);
  const [groupCardMembers, setGroupCardMembers] = useState<
    Record<number, GroupHomeMember[]>
  >({});
  const [groupCardImages, setGroupCardImages] = useState<
    Record<number, string | null>
  >({});

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      try {
        const [dashboardResult, profileResult] = await Promise.allSettled([
          getPortfolioDashboard(),
          getMyProfile(),
        ]);

        if (!isMounted) return;

        if (dashboardResult.status === "fulfilled") {
          setDashboard(dashboardResult.value);
        }

        if (profileResult.status === "fulfilled") {
          const profile = profileResult.value?.data;
          if (profile) {
            setProfileName(profile.name?.trim() || profile.userId || "\uC0AC\uC6A9\uC790");
            setProfileImageUrl(profile.profileImageUrl ?? null);
            setProfileUserKey(profile.userKey ?? null);
          }
        }
      } catch {
        // API 오류가 발생해도 loading 상태는 반드시 해제
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    void load();

    return () => {
      isMounted = false;
    };
  }, []);

  const summary = dashboard?.summary ?? null;
  const allocationItems = useMemo(() => {
    const items = (dashboard?.allocations ?? [])
      .filter((item) => item.label !== "ETF")
      .map((item) => ({
        label: getAllocationLabel(item.label),
        percent: normalizePercent(item.percent),
        color: getAllocationColor(item.label),
      }));

    const hasCash = items.some((item) => item.label === "예수금");
    const summaryData = dashboard?.summary;
    if (
      !hasCash &&
      summaryData &&
      summaryData.availableCash > 0 &&
      summaryData.totalAssetAmount > 0
    ) {
      items.push({
        label: "예수금",
        percent: normalizePercent(
          (summaryData.availableCash / summaryData.totalAssetAmount) * 100,
        ),
        color: getAllocationColor("CASH"),
      });
    }

    return items;
  }, [dashboard?.allocations, dashboard?.summary]);
  const allocationSegments = useMemo(
    () =>
      buildDonutSegments(allocationItems.filter((item) => item.percent > 0)),
    [allocationItems],
  );

  const groupCards = useMemo(
    () => dashboard?.groupPortfolios ?? [],
    [dashboard],
  );
  const topHoldings = dashboard?.topHoldings ?? [];
  const filteredHoldings = searchQuery.trim()
    ? topHoldings.filter(
        (h) =>
          h.stockName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          h.stockCode.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : topHoldings;
  const safeGroupIndex =
    groupCards.length === 0
      ? 0
      : Math.min(currentGroupIndex, groupCards.length - 1);

  const totalAssetAmount = summary?.totalAssetAmount ?? 0;
  const totalProfitLoss = summary?.totalProfitLoss ?? 0;
  const totalProfitRate = summary?.totalProfitRate ?? 0;
  const isPositiveProfit = totalProfitLoss >= 0;
  const greetingName = withHonorific(profileName);
  const totalProfitBadgeClass = isPositiveProfit
    ? "bg-secondary"
    : "bg-[#6A6FD9]";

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

  useEffect(() => {
    let cancelled = false;

    if (!profileUserKey || groupCards.length === 0) {
      setGroupCardMembers({});
      return () => {
        cancelled = true;
      };
    }

    const loadGroupCardMembers = async () => {
      const results = await Promise.allSettled(
        groupCards.map((card) => getGroupHome(card.groupId, profileUserKey)),
      );

      if (cancelled) {
        return;
      }

      const nextMembers: Record<number, GroupHomeMember[]> = {};
      const nextImages: Record<number, string | null> = {};

      results.forEach((result, index) => {
        if (result.status === "fulfilled") {
          nextMembers[groupCards[index].groupId] = result.value.members ?? [];
          nextImages[groupCards[index].groupId] = result.value.groupImageUrl ?? null;
        }
      });

      setGroupCardMembers(nextMembers);
      setGroupCardImages(nextImages);
    };

    void loadGroupCardMembers();

    return () => {
      cancelled = true;
    };
  }, [groupCards, profileUserKey]);

  return (
    <section className="min-h-screen bg-[#F5F5F7] text-slate-900">
      <main className="mx-auto flex w-full max-w-[480px] flex-col px-4 pb-[calc(env(safe-area-inset-bottom,0px)+72px)] pt-[calc(env(safe-area-inset-top,0px)+18px)]">
        <section className="flex items-center justify-between pb-3 pt-4">
          <Link
            to="/profile"
            aria-label={`${greetingName} \uD504\uB85C\uD544 \uBCF4\uAE30`}
            className="flex min-w-0 items-center gap-3 active:opacity-70"
          >
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E8E7FB] text-[15px] font-semibold shadow-[0_8px_18px_rgba(124,120,232,0.10)] ${getAvatarTone(
                profileName,
              )}`}
            >
              {profileImageUrl ? (
                <img
                  src={profileImageUrl}
                  alt={greetingName}
                  className="h-full w-full object-cover"
                />
              ) : (
                getAvatarLabel(profileName)
              )}
            </div>

            <div className="min-w-0">
              <p className="text-[12px] font-medium text-[#9AA1B4]">
                {"\uC548\uB155\uD558\uC138\uC694,"}
              </p>
              <p className="mt-0.5 truncate text-[22px] font-medium tracking-[-0.04em] text-[#1F2435]">
                {greetingName}
              </p>
            </div>
          </Link>

          <div className="shrink-0 rounded-full border border-[#E8EAF2] bg-white/92 shadow-[0_10px_24px_rgba(31,36,53,0.06)]">
            <NotificationBell />
          </div>
        </section>

        <section className="px-0 py-6 text-center">
          <p className="mb-2 text-[13px] font-normal text-slate-400">총 자산</p>
          <h2 className="mb-2 text-[38px] font-bold tracking-tight text-[#7C78E8]">
            {loading ? "-" : formatCurrency(totalAssetAmount)}
          </h2>

          <p className="mb-3 text-[13px] font-normal text-slate-400">
            출금 가능 예수금{" "}
            <span className="font-semibold text-[#6285FF]">
              {loading ? "-" : formatCurrency(summary?.availableCash ?? 0)}
            </span>
          </p>

          <div
            className={`inline-flex items-center gap-1 rounded-full px-4 py-2 text-[13px] font-normal text-white ${totalProfitBadgeClass}`}
          >
            <TrendUpIcon
              className={
                isPositiveProfit ? "h-3.5 w-3.5" : "h-3.5 w-3.5 rotate-180"
              }
            />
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

        <section className="py-6">
          <div className="mb-4 flex items-center justify-between px-1">
            <h3 className="text-[18px] font-normal tracking-[-0.03em] text-slate-900">
              나의 모임 포트폴리오
            </h3>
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
                    transform: `translateX(-${safeGroupIndex * (GROUP_PORTFOLIO_CARD_WIDTH + GROUP_PORTFOLIO_CARD_GAP)}px)`,
                    opacity: isGroupTransitioning ? 0.5 : 1,
                  }}
                >
                  {groupCards.map((card, index) => {
                    const isFeatured = index === 0;
                    const members = groupCardMembers[card.groupId] ?? [];
                    const groupImageUrl = groupCardImages[card.groupId] ?? null;
                    const extraMembers =
                      card.memberCount > 1
                        ? `+${card.memberCount - 1}`
                        : undefined;

                    return (
                      <Link
                        key={card.groupId}
                        to={`/portfolio/group?groupId=${card.groupId}`}
                        aria-label={`${card.groupName} 포트폴리오 상세 보기`}
                        className="block shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7C78E8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F5F7]"
                        style={{
                          width: GROUP_PORTFOLIO_CARD_WIDTH,
                          height: 160,
                          marginRight: GROUP_PORTFOLIO_CARD_GAP,
                        }}
                      >
                        <article
                          className={`relative overflow-hidden rounded-[28px] border shadow-[0_10px_22px_rgba(51,65,85,0.06)] transition-transform duration-200 hover:-translate-y-0.5 ${
                            isFeatured
                              ? "border-[#7C78E8]/10 bg-[linear-gradient(135deg,#7C78E8_0%,#5F58D8_100%)] px-5 py-5 text-white"
                              : "border-slate-100 bg-white px-5 py-5 text-slate-900"
                          }`}
                        >
                          {groupImageUrl ? (
                            <>
                              <img
                                src={groupImageUrl}
                                alt={card.groupName}
                                className="absolute inset-0 h-full w-full object-cover"
                              />
                              <div
                                className={`absolute inset-0 ${
                                  isFeatured
                                    ? "bg-[linear-gradient(135deg,rgba(124,120,232,0.82)_0%,rgba(95,88,216,0.72)_100%)]"
                                    : "bg-white/75 backdrop-blur-[2px]"
                                }`}
                              />
                            </>
                          ) : null}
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
                              {members.length > 0 ? (
                                <div className="flex max-w-[180px] flex-wrap items-center gap-1.5">
                                  {members.map((member, memberIndex) => {
                                    const memberName = member.displayName ?? member.name;

                                    return (
                                      <div
                                        key={member.userKey || `${card.groupId}-${memberIndex}`}
                                        className={`flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 text-[11px] font-medium ${
                                          isFeatured
                                            ? "border-white/40 bg-white/90 text-[#4B4F66]"
                                            : "border-slate-100 bg-slate-100 text-slate-500"
                                        }`}
                                      >
                                        {member.avatarUrl ? (
                                          <img
                                            src={member.avatarUrl}
                                            alt={memberName}
                                            className="h-full w-full object-cover"
                                          />
                                        ) : (
                                          getAvatarLabel(memberName)
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              ) : (
                                <>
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
                                </>
                              )}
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
                  {loading
                    ? "-"
                    : formatCurrency(summary?.totalAssetAmount ?? 0)}
                </p>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-[13px] font-normal text-white ${
                  totalProfitRate >= 0 ? "bg-secondary" : "bg-[#6A6FD9]"
                }`}
              >
                {loading
                  ? "-"
                  : formatSignedRate(summary?.totalProfitRate ?? 0)}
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

            <button
              type="button"
              aria-label="종목 검색"
              onClick={() => {
                setIsSearchOpen((prev) => !prev);
                setSearchQuery("");
              }}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-100 bg-white text-slate-400 shadow-[0_8px_16px_rgba(51,65,85,0.04)]"
            >
              <SearchIcon />
            </button>
          </div>

          {isSearchOpen && (
            <div className="mt-3 px-1">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="종목명 또는 종목코드 검색"
                autoFocus
                className="w-full rounded-[16px] border border-slate-200 bg-white px-4 py-2.5 text-[14px] font-normal text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7C78E8]/40"
              />
            </div>
          )}

          <div className="mt-3 space-y-3">
            {filteredHoldings.length === 0 ? (
              <article className="rounded-[24px] border border-slate-100 bg-white px-4 py-8 text-center text-[14px] font-normal text-slate-400 shadow-[0_6px_18px_rgba(51,65,85,0.04)]">
                {searchQuery.trim()
                  ? "검색 결과가 없습니다."
                  : "보유 종목이 없습니다."}
              </article>
            ) : (
              filteredHoldings.map((holding) => {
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
