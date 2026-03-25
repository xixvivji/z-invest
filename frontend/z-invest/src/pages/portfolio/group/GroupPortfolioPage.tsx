import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  formatDate,
  formatKRW,
  getInitials,
  getProposalStatusLabel,
} from "@/pages/group-account/shared/groupAccountUtils";
import type {
  GroupHomeResponse,
  GroupInvestVoteSummary,
} from "@/shared/api/group_account";
import { getGroupHome, getGroupInvestVotes } from "@/shared/api/group_account";
import { getMyProfile } from "@/shared/api/profile";
import { Header } from "@/widgets/header/Header";
import { getIconStyle } from "@/widgets/header/getIconStyle";

type AssetCardItem =
  | {
      type: "stock";
      key: string;
      title: string;
      subtitle: string;
      amount: number;
      highlight: string;
      highlightClassName: string;
      href: string;
      avatarLabel: string;
      avatarClassName: string;
    }
  | {
      type: "cash";
      key: string;
      title: string;
      subtitle: string;
      amount: number;
      highlight: string;
      highlightClassName: string;
      avatarLabel: string;
      avatarClassName: string;
    };

function parseGroupId(value: string | null) {
  if (!value) return null;

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function formatPercent(value: number) {
  return `${value.toFixed(1)}%`;
}

function getCountdownLabel(endDate: string | null | undefined) {
  if (!endDate) {
    return null;
  }

  const target = new Date(endDate);
  if (Number.isNaN(target.getTime())) {
    return null;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);

  const diffDays = Math.round(
    (target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
  );

  if (diffDays > 0) return `D-${diffDays}`;
  if (diffDays === 0) return "D-Day";
  return `D+${Math.abs(diffDays)}`;
}

function formatFlowDateLabel(value: string | null | undefined) {
  if (!value) {
    return "지금";
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return "지금";
  }

  return `${parsed.getMonth() + 1}/${parsed.getDate()}`;
}

function formatRelativeTime(value: string | null | undefined) {
  if (!value) {
    return "방금 전";
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return "방금 전";
  }

  const diffMinutes = Math.max(
    1,
    Math.floor((Date.now() - parsed.getTime()) / (1000 * 60)),
  );

  if (diffMinutes < 60) {
    return `${diffMinutes}분 전`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours}시간 전`;
  }

  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}일 전`;
}

function getHoldingTone(seed: string) {
  const hash = seed
    .split("")
    .reduce((acc, char) => acc + char.charCodeAt(0), 0);

  switch (hash % 5) {
    case 0:
      return "bg-[#E9EEFF] text-[#6C78E8]";
    case 1:
      return "bg-[#F1ECFF] text-[#8D6BEB]";
    case 2:
      return "bg-[#EAF7ED] text-[#68B27E]";
    case 3:
      return "bg-[#FFF1E9] text-[#D18A5B]";
    default:
      return "bg-[#EEF1F7] text-[#7A8296]";
  }
}

function buildChartPoints(values: number[]) {
  const safeValues =
    values.length === 0
      ? [0, 0]
      : values.length === 1
        ? [values[0], values[0]]
        : values;
  const min = Math.min(...safeValues);
  const max = Math.max(...safeValues);
  const hasRange = max !== min;

  return safeValues.map((value, index) => {
    const x =
      safeValues.length === 1 ? 50 : (index / (safeValues.length - 1)) * 100;
    const y = hasRange ? 18 - ((value - min) / (max - min)) * 12 : 10;

    return {
      x,
      y,
    };
  });
}

function buildChartLinePath(values: number[]) {
  const points = buildChartPoints(values);

  return points.reduce((path, point, index) => {
    const segment = `${point.x} ${point.y}`;
    return `${path}${index === 0 ? "M " : " L "}${segment}`;
  }, "");
}

function buildChartAreaPath(values: number[]) {
  const linePath = buildChartLinePath(values);
  return `${linePath} V 20 H 0 Z`;
}

const GroupPortfolioPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [groupDetail, setGroupDetail] = useState<GroupHomeResponse | null>(null);
  const [investVotes, setInvestVotes] = useState<GroupInvestVoteSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const groupId = parseGroupId(searchParams.get("groupId"));

  useEffect(() => {
    let isMounted = true;

    const loadGroupPortfolio = async () => {
      if (!groupId) {
        setErrorMessage("모임 정보가 올바르지 않습니다.");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setErrorMessage("");

        const profileResponse = await getMyProfile();
        const userKey = profileResponse.data.userKey;

        if (!userKey) {
          throw new Error("userKey is missing.");
        }

        const [detail, votes] = await Promise.all([
          getGroupHome(groupId, userKey),
          getGroupInvestVotes(groupId),
        ]);

        if (!isMounted) return;

        setGroupDetail(detail);
        setInvestVotes(votes);
      } catch (error) {
        if (!isMounted) return;

        console.error(error);
        setErrorMessage("모임 포트폴리오를 불러오지 못했습니다.");
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void loadGroupPortfolio();

    return () => {
      isMounted = false;
    };
  }, [groupId]);

  const executedVotes = useMemo(
    () => investVotes.filter((vote) => vote.status === "EXECUTED"),
    [investVotes],
  );

  const holdingItems = useMemo(() => {
    const holdingMap = new Map<
      string,
      {
        stockCode: string;
        stockName: string;
        investedAmount: number;
        executionCount: number;
        lastExecutedAt: string | null;
      }
    >();

    executedVotes.forEach((vote) => {
      const existing = holdingMap.get(vote.stockCode);

      if (existing) {
        existing.investedAmount += vote.amount;
        existing.executionCount += 1;

        if (
          vote.completedAt &&
          (!existing.lastExecutedAt || vote.completedAt > existing.lastExecutedAt)
        ) {
          existing.lastExecutedAt = vote.completedAt;
        }

        return;
      }

      holdingMap.set(vote.stockCode, {
        stockCode: vote.stockCode,
        stockName: vote.stockName,
        investedAmount: vote.amount,
        executionCount: 1,
        lastExecutedAt: vote.completedAt,
      });
    });

    return Array.from(holdingMap.values()).sort(
      (left, right) => right.investedAmount - left.investedAmount,
    );
  }, [executedVotes]);

  const totalExecutedAmount = useMemo(
    () => executedVotes.reduce((sum, vote) => sum + vote.amount, 0),
    [executedVotes],
  );

  const totalAssetAmount = (groupDetail?.cashBalance ?? 0) + totalExecutedAmount;
  const utilizationRate =
    totalAssetAmount > 0 ? (totalExecutedAmount / totalAssetAmount) * 100 : 0;
  const countdownLabel = getCountdownLabel(groupDetail?.endDate);
  const subtitle =
    groupDetail?.category?.trim() ||
    groupDetail?.stockAccountName ||
    "모임 포트폴리오";

  const chartPoints = useMemo(() => {
    const sortedVotes = [...executedVotes].sort((left, right) => {
      const leftTime = new Date(left.completedAt ?? left.createdAt).getTime();
      const rightTime = new Date(right.completedAt ?? right.createdAt).getTime();
      return leftTime - rightTime;
    });

    const points = sortedVotes.slice(-6).map((vote) => ({
      label: formatFlowDateLabel(vote.completedAt ?? vote.createdAt),
      value: vote.amount,
    }));

    if (points.length === 0) {
      return [
        { label: "시작", value: 0 },
        { label: "현재", value: 0 },
      ];
    }

    if (points.length === 1) {
      return [
        { label: "직전", value: Math.max(points[0].value * 0.6, 0) },
        points[0],
      ];
    }

    return points;
  }, [executedVotes]);

  const chartValues = chartPoints.map((point) => point.value);
  const chartLinePath = useMemo(
    () => buildChartLinePath(chartValues),
    [chartValues],
  );
  const chartAreaPath = useMemo(
    () => buildChartAreaPath(chartValues),
    [chartValues],
  );

  const assetCards = useMemo<AssetCardItem[]>(() => {
    const stockCards: AssetCardItem[] = holdingItems.map((holding) => {
      const assetRate =
        totalExecutedAmount > 0
          ? (holding.investedAmount / totalExecutedAmount) * 100
          : 0;

      return {
        type: "stock",
        key: holding.stockCode,
        title: holding.stockName,
        subtitle: `${holding.executionCount}회 집행`,
        amount: holding.investedAmount,
        highlight: `자산 비중 ${formatPercent(assetRate)}`,
        highlightClassName: "text-primary",
        href: `/stock/${holding.stockCode}`,
        avatarLabel: holding.stockName.charAt(0),
        avatarClassName: getHoldingTone(holding.stockCode),
      };
    });

    if (!groupDetail) {
      return stockCards;
    }

    return [
      ...stockCards,
      {
        type: "cash",
        key: "cash-balance",
        title: "현금 (CMA)",
        subtitle: "모임 예수금",
        amount: groupDetail.cashBalance,
        highlight: `자산 비중 ${formatPercent(
          totalAssetAmount > 0 ? (groupDetail.cashBalance / totalAssetAmount) * 100 : 0,
        )}`,
        highlightClassName: "text-[#5AA06B]",
        avatarLabel: "₩",
        avatarClassName: "bg-primary/10 text-primary",
      },
    ];
  }, [groupDetail, holdingItems, totalAssetAmount, totalExecutedAmount]);

  const latestActivity = useMemo(() => {
    if (!groupDetail) {
      return null;
    }

    const latestVote = [...investVotes].sort((left, right) => {
      const leftTime = new Date(left.completedAt ?? left.createdAt).getTime();
      const rightTime = new Date(right.completedAt ?? right.createdAt).getTime();
      return rightTime - leftTime;
    })[0];

    if (!latestVote) {
      return null;
    }

    const proposer =
      groupDetail.members.find(
        (member) => member.userKey === latestVote.proposerUserKey,
      ) ?? null;
    const actorName = proposer?.displayName ?? proposer?.name ?? "멤버";
    const actorAvatarUrl = proposer?.avatarUrl ?? null;
    const actionLabel =
      latestVote.status === "EXECUTED"
        ? `${latestVote.stockName}에 ${formatKRW(latestVote.amount)}원을 투자했습니다.`
        : `${latestVote.stockName} 투자 제안을 등록했습니다.`;

    return {
      actorName,
      actorAvatarUrl,
      actionLabel,
      timeLabel: formatRelativeTime(latestVote.completedAt ?? latestVote.createdAt),
      statusLabel: getProposalStatusLabel(latestVote.status),
    };
  }, [groupDetail, investVotes]);

  return (
    <>
      <Header
        title="포트폴리오 상세"
        borderColor="border-primary/10"
        backgroundClass="bg-[#F6F6F8]/80 backdrop-blur-md"
        rightContent={
          groupId ? (
            <button
              type="button"
              onClick={() => navigate(`/group-account?groupId=${groupId}`)}
              className="flex h-10 w-10 items-center justify-end text-[#2C3143] active:opacity-60"
              aria-label="모임 정보"
            >
              <span
                className="h-5 w-5 bg-current"
                style={getIconStyle("/icons/header/setting.svg")}
              />
            </button>
          ) : null
        }
      />

      <div className="min-h-screen bg-[#F6F6F8] pb-[calc(env(safe-area-inset-bottom,0px)+96px)]">
        <main className="mx-auto w-full max-w-[420px] pb-10 pt-[72px]">
          {errorMessage ? (
            <div className="mx-4 rounded-[20px] border border-[#F2D4D4] bg-[#FFF7F7] px-4 py-3 text-[13px] font-medium text-[#C15D5D]">
              {errorMessage}
            </div>
          ) : null}

          {isLoading || !groupDetail ? (
            <section className="mx-4 rounded-[24px] border border-[#ECECF1] bg-white px-6 py-8 text-center shadow-[0_10px_30px_rgba(31,34,53,0.04)]">
              <p className="text-[15px] font-medium text-[#8B90A0]">
                모임 포트폴리오를 불러오는 중입니다.
              </p>
            </section>
          ) : (
            <>
              <section className="px-6 pb-4 pt-6">
                <div className="mb-3 flex items-center gap-2">
                  {countdownLabel ? (
                    <span className="rounded-full bg-primary px-3 py-1 text-[12px] font-bold text-white">
                      {countdownLabel}
                    </span>
                  ) : null}
                  <span className="text-[14px] font-semibold text-primary">
                    {subtitle}
                  </span>
                </div>

                <h2 className="text-[30px] font-extrabold tracking-[-0.05em] text-[#20253A]">
                  {groupDetail.groupName}
                </h2>
              </section>

              <section className="space-y-4 px-4">
                <div className="rounded-[28px] border border-primary/5 bg-white p-6 shadow-sm">
                  <p className="mb-1 text-[14px] font-medium text-[#8B90A0]">
                    총 자산 평가액
                  </p>

                  <div className="mb-4 flex items-end justify-between gap-4">
                    <div className="min-w-0">
                      <span className="text-[36px] font-bold tracking-[-0.05em] text-[#20253A]">
                        ₩{formatKRW(totalAssetAmount)}
                      </span>
                      <span className="ml-2 text-[14px] font-bold text-primary">
                        집행률 {formatPercent(utilizationRate)}
                      </span>
                    </div>
                  </div>

                  <div className="relative h-20 w-full">
                    <svg className="h-full w-full" viewBox="0 0 100 20">
                      <defs>
                        <linearGradient
                          id="group-portfolio-chart-gradient"
                          x1="0%"
                          x2="0%"
                          y1="0%"
                          y2="100%"
                        >
                          <stop
                            offset="0%"
                            style={{ stopColor: "#7D7BEF", stopOpacity: 1 }}
                          />
                          <stop
                            offset="100%"
                            style={{ stopColor: "#7D7BEF", stopOpacity: 0 }}
                          />
                        </linearGradient>
                      </defs>

                      <path
                        d={chartLinePath}
                        fill="none"
                        stroke="#7D7BEF"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      <path
                        d={chartAreaPath}
                        fill="url(#group-portfolio-chart-gradient)"
                        opacity="0.1"
                      />
                    </svg>
                  </div>

                  <div className="mt-2 flex justify-between text-[10px] font-medium text-[#B0B6C5]">
                    {chartPoints.map((point, index) => (
                      <span key={`${point.label}-${index}`}>{point.label}</span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-[24px] border border-primary/5 bg-white p-5 shadow-sm">
                    <p className="mb-1 text-[12px] font-medium text-[#8B90A0]">
                      투자 원금
                    </p>
                    <p className="text-[22px] font-bold tracking-[-0.04em] text-[#20253A]">
                      ₩{formatKRW(totalExecutedAmount)}
                    </p>
                  </div>

                  <div className="rounded-[24px] border border-primary/5 bg-white p-5 shadow-sm">
                    <p className="mb-1 text-[12px] font-medium text-[#8B90A0]">
                      남은 예수금
                    </p>
                    <p className="text-[22px] font-bold tracking-[-0.04em] text-primary">
                      ₩{formatKRW(groupDetail.cashBalance)}
                    </p>
                  </div>
                </div>
              </section>

              <section className="mt-8 px-4">
                <div className="mb-4 flex items-center justify-between px-2">
                  <h3 className="text-[22px] font-bold tracking-[-0.04em] text-[#20253A]">
                    보유 자산 <span className="ml-1 text-primary">{assetCards.length}</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => navigate(`/group-account?groupId=${groupId}`)}
                    className="text-[14px] font-semibold text-primary"
                  >
                    전체보기
                  </button>
                </div>

                <div className="space-y-3">
                  {assetCards.length ? (
                    assetCards.map((asset) => {
                      const content = (
                        <div className="flex items-center gap-4 rounded-[24px] border border-primary/5 bg-white p-4 shadow-sm">
                          <div
                            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-[18px] font-bold ${asset.avatarClassName}`}
                          >
                            {asset.avatarLabel}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-4">
                              <h4 className="truncate text-[17px] font-bold text-[#20253A]">
                                {asset.title}
                              </h4>
                              <p className="shrink-0 text-right text-[18px] font-bold tracking-[-0.03em] text-[#20253A]">
                                ₩{formatKRW(asset.amount)}
                              </p>
                            </div>

                            <div className="mt-1 flex items-center justify-between gap-4 text-[12px] text-[#8B90A0]">
                              <span>{asset.subtitle}</span>
                              <span className={`font-bold ${asset.highlightClassName}`}>
                                {asset.highlight}
                              </span>
                            </div>
                          </div>
                        </div>
                      );

                      if (asset.type === "stock") {
                        return (
                          <Link
                            key={asset.key}
                            to={asset.href}
                            className="block rounded-[24px] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F6F8]"
                          >
                            {content}
                          </Link>
                        );
                      }

                      return <div key={asset.key}>{content}</div>;
                    })
                  ) : (
                    <div className="rounded-[24px] border border-dashed border-[#D8DCE8] bg-[#FAFBFD] px-5 py-6 text-center text-[14px] font-medium text-[#8B90A0]">
                      아직 보유 자산이 없습니다.
                    </div>
                  )}
                </div>
              </section>

              <section className="mt-8 px-4">
                <h3 className="mb-4 px-2 text-[22px] font-bold tracking-[-0.04em] text-[#20253A]">
                  최근 포트폴리오 변동
                </h3>

                {latestActivity ? (
                  <div className="flex gap-4 rounded-[28px] border border-primary/10 bg-primary/5 p-5">
                    <div className="flex shrink-0 flex-col items-center gap-1">
                      <div className="h-10 w-10 overflow-hidden rounded-full border-2 border-white bg-white shadow-sm">
                        {latestActivity.actorAvatarUrl ? (
                          <img
                            src={latestActivity.actorAvatarUrl}
                            alt={latestActivity.actorName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-[#EEF1FF] text-[12px] font-bold text-primary">
                            {getInitials(latestActivity.actorName)}
                          </div>
                        )}
                      </div>
                      <div className="w-max whitespace-nowrap rounded-full bg-primary px-1.5 py-0.5 text-[9px] font-bold text-white">
                        {latestActivity.statusLabel}
                      </div>
                    </div>

                    <div className="flex-1">
                      <p className="text-[14px] leading-relaxed text-[#20253A]">
                        <span className="font-bold">
                          {latestActivity.actorName}님
                        </span>{" "}
                        {latestActivity.actionLabel.includes(" 투자 제안") ? (
                          <>
                            <span className="font-bold text-primary">
                              {latestActivity.actionLabel.replace(
                                " 투자 제안을 등록했습니다.",
                                "",
                              )}
                            </span>
                            투자 제안을 등록했습니다.
                          </>
                        ) : (
                          latestActivity.actionLabel
                        )}
                      </p>
                      <p className="mt-1 text-[12px] text-[#8B90A0]">
                        {latestActivity.timeLabel}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-[24px] border border-dashed border-[#D8DCE8] bg-[#FAFBFD] px-5 py-6 text-center text-[14px] font-medium text-[#8B90A0]">
                    아직 포트폴리오 변동 내역이 없습니다.
                  </div>
                )}
              </section>

              <section className="mt-8 px-4">
                <div className="rounded-[24px] bg-white px-5 py-4 shadow-sm">
                  <div className="flex items-center justify-between gap-3 text-[13px]">
                    <span className="font-medium text-[#98A2B3]">계좌 번호</span>
                    <span className="font-semibold text-[#20253A]">
                      {groupDetail.stockAccountNumber}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3 text-[13px]">
                    <span className="font-medium text-[#98A2B3]">참여 인원</span>
                    <span className="font-semibold text-[#20253A]">
                      {groupDetail.memberCount}명
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3 text-[13px]">
                    <span className="font-medium text-[#98A2B3]">종료일</span>
                    <span className="font-semibold text-[#20253A]">
                      {formatDate(groupDetail.endDate)}
                    </span>
                  </div>
                </div>
              </section>
            </>
          )}
        </main>
      </div>
    </>
  );
};

export default GroupPortfolioPage;
