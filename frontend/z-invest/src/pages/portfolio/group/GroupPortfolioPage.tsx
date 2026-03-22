import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  formatDate,
  formatKRW,
  getProposalStatusLabel,
} from "@/pages/group-account/shared/groupAccountUtils";
import type {
  GroupHomeResponse,
  GroupInvestVoteSummary,
} from "@/shared/api/group_account";
import { getGroupHome, getGroupInvestVotes } from "@/shared/api/group_account";
import { getMyProfile } from "@/shared/api/profile";
import { Header } from "@/widgets/header/Header";

function parseGroupId(value: string | null) {
  if (!value) {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

const GroupPortfolioPage = () => {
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
        setErrorMessage("Group id is missing.");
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

        if (!isMounted) {
          return;
        }

        setGroupDetail(detail);
        setInvestVotes(votes);
      } catch (error) {
        if (!isMounted) {
          return;
        }

        console.error(error);
        setErrorMessage("Failed to load the group portfolio.");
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

  const totalExecutedAmount = executedVotes.reduce(
    (sum, vote) => sum + vote.amount,
    0,
  );
  const pendingVotes = investVotes.filter(
    (vote) => vote.status === "IN_PROGRESS" || vote.status === "AWAITING_EXECUTION_CONFIRM",
  );

  return (
    <>
      <Header
        title="Group portfolio"
        borderColor="border-[#E3E7EF]"
        backgroundClass="bg-[rgba(244,246,249,0.82)] backdrop-blur-md"
      />

      <div className="min-h-screen bg-[#F4F6F9] pb-[calc(env(safe-area-inset-bottom,0px)+88px)]">
        <main className="mx-auto w-full max-w-[480px] px-5 pb-8 pt-[65px]">
          {errorMessage ? (
            <div className="rounded-[20px] border border-[#F2D4D4] bg-[#FFF7F7] px-4 py-3 text-[13px] font-medium text-[#C15D5D]">
              {errorMessage}
            </div>
          ) : null}

          {isLoading || !groupDetail ? (
            <section className="rounded-[24px] border border-[#ECECF1] bg-white px-6 py-8 text-center shadow-[0_10px_30px_rgba(31,34,53,0.04)]">
              <p className="text-[15px] font-medium text-[#8B90A0]">
                Loading group portfolio...
              </p>
            </section>
          ) : (
            <>
              <section className="overflow-hidden rounded-[28px] border border-[#E7EBF3] bg-white shadow-[0_10px_30px_rgba(31,34,53,0.04)]">
                <div className="relative h-[176px] overflow-hidden bg-[linear-gradient(135deg,#4B4E78_0%,#5F6CC8_52%,#8F88F1_100%)] px-6 py-6 text-white">
                  {groupDetail.groupImageUrl ? (
                    <img
                      src={groupDetail.groupImageUrl}
                      alt={groupDetail.groupName}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  ) : null}
                  <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(75,78,120,0.88)_0%,rgba(95,108,200,0.74)_52%,rgba(143,136,241,0.74)_100%)]" />
                  <div className="relative z-10">
                    <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-white/70">
                      Group Portfolio
                    </p>
                    <h2 className="mt-2 text-[26px] font-bold tracking-[-0.03em] text-white">
                      {groupDetail.groupName}
                    </h2>
                    <p className="mt-2 text-[13px] font-medium text-white/80">
                      {groupDetail.stockAccountNumber}
                    </p>
                    <p className="mt-5 text-[13px] font-medium text-white/70">
                      Current group cash
                    </p>
                    <p className="mt-1 text-[30px] font-extrabold tracking-[-0.04em] text-white">
                      {formatKRW(groupDetail.cashBalance)}
                    </p>
                  </div>
                </div>
              </section>

              <section className="mt-5 grid grid-cols-2 gap-3">
                <article className="rounded-[22px] bg-white px-5 py-5 shadow-[0_8px_24px_rgba(31,34,53,0.04)]">
                  <p className="text-[13px] font-medium text-[#98A2B3]">
                    Executed amount
                  </p>
                  <p className="mt-2 text-[21px] font-bold tracking-[-0.03em] text-[#20253A]">
                    {formatKRW(totalExecutedAmount)}
                  </p>
                </article>
                <article className="rounded-[22px] bg-white px-5 py-5 shadow-[0_8px_24px_rgba(31,34,53,0.04)]">
                  <p className="text-[13px] font-medium text-[#98A2B3]">
                    Executed positions
                  </p>
                  <p className="mt-2 text-[21px] font-bold tracking-[-0.03em] text-[#20253A]">
                    {holdingItems.length}
                  </p>
                </article>
              </section>

              <section className="mt-5 rounded-[22px] bg-white px-5 py-5 shadow-[0_8px_24px_rgba(31,34,53,0.04)]">
                <div className="flex items-center justify-between gap-3 text-[14px]">
                  <span className="font-medium text-[#98A2B3]">Category</span>
                  <span className="font-semibold text-[#20253A]">
                    {groupDetail.category || "-"}
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between gap-3 text-[14px]">
                  <span className="font-medium text-[#98A2B3]">End date</span>
                  <span className="font-semibold text-[#20253A]">
                    {formatDate(groupDetail.endDate ?? null)}
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between gap-3 text-[14px]">
                  <span className="font-medium text-[#98A2B3]">Members</span>
                  <span className="font-semibold text-[#20253A]">
                    {groupDetail.memberCount}
                  </span>
                </div>
              </section>

              <section className="mt-6">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-[18px] font-bold text-[#20253A]">
                    Executed positions
                  </h3>
                  <span className="text-[12px] font-medium text-[#98A2B3]">
                    {holdingItems.length} items
                  </span>
                </div>

                {holdingItems.length ? (
                  <div className="space-y-3">
                    {holdingItems.map((holding) => (
                      <article
                        key={holding.stockCode}
                        className="rounded-[20px] bg-white px-4 py-4 shadow-[0_8px_24px_rgba(31,34,53,0.04)]"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate text-[15px] font-bold text-[#20253A]">
                              {holding.stockName}
                            </p>
                            <p className="mt-1 text-[12px] font-medium text-[#98A2B3]">
                              {holding.stockCode}
                            </p>
                          </div>
                          <span className="rounded-full bg-[#EEF6FF] px-3 py-1 text-[11px] font-semibold text-[#4F79D7]">
                            {holding.executionCount} buys
                          </span>
                        </div>
                        <div className="mt-3 flex items-center justify-between text-[13px]">
                          <span className="font-medium text-[#98A2B3]">
                            Invested amount
                          </span>
                          <span className="font-semibold text-[#20253A]">
                            {formatKRW(holding.investedAmount)}
                          </span>
                        </div>
                        <div className="mt-2 flex items-center justify-between text-[13px]">
                          <span className="font-medium text-[#98A2B3]">
                            Last executed
                          </span>
                          <span className="font-semibold text-[#20253A]">
                            {formatDate(holding.lastExecutedAt)}
                          </span>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-[22px] border border-dashed border-[#D8DCE8] bg-[#FAFBFD] px-5 py-6 text-center text-[14px] font-medium text-[#8B90A0]">
                    No executed investments yet.
                  </div>
                )}
              </section>

              <section className="mt-6">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-[18px] font-bold text-[#20253A]">
                    Pending proposals
                  </h3>
                  <span className="text-[12px] font-medium text-[#98A2B3]">
                    {pendingVotes.length} items
                  </span>
                </div>

                {pendingVotes.length ? (
                  <div className="space-y-3">
                    {pendingVotes.map((proposal) => (
                      <article
                        key={proposal.voteId}
                        className="rounded-[20px] bg-white px-4 py-4 shadow-[0_8px_24px_rgba(31,34,53,0.04)]"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate text-[15px] font-bold text-[#20253A]">
                              {proposal.stockName}
                            </p>
                            <p className="mt-1 text-[12px] font-medium text-[#98A2B3]">
                              {proposal.title}
                            </p>
                          </div>
                          <span className="rounded-full bg-[#F4F5F8] px-3 py-1 text-[11px] font-semibold text-[#6A7083]">
                            {getProposalStatusLabel(proposal.status)}
                          </span>
                        </div>
                        <div className="mt-3 flex items-center justify-between text-[13px]">
                          <span className="font-medium text-[#98A2B3]">
                            Proposed amount
                          </span>
                          <span className="font-semibold text-[#20253A]">
                            {formatKRW(proposal.amount)}
                          </span>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-[22px] border border-dashed border-[#D8DCE8] bg-[#FAFBFD] px-5 py-6 text-center text-[14px] font-medium text-[#8B90A0]">
                    No pending proposals.
                  </div>
                )}
              </section>
            </>
          )}
        </main>
      </div>
    </>
  );
};

export default GroupPortfolioPage;
