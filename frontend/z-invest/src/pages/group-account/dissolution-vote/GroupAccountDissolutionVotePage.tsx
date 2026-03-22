import { useEffect, useState } from "react";
import { AxiosError } from "axios";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  formatDateTime,
  getInitials,
  getVoteStatusLabel,
} from "@/pages/group-account/shared/groupAccountUtils";
import type { GroupDissolutionVoteDetailResponse } from "@/shared/api/group_account";
import {
  getGroupDissolutionVoteDetail,
  proposeGroupDissolution,
  voteGroupDissolution,
} from "@/shared/api/group_account";
import { getMyProfile } from "@/shared/api/profile";
import { Header } from "@/widgets/header/Header";

function parseGroupId(value: string | null) {
  if (!value) {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function getVoteStatusTone(voteStatus: string) {
  switch (voteStatus) {
    case "APPROVED":
      return "bg-[#E8F7EA] text-[#4B9B67]";
    case "REJECTED":
      return "bg-[#FFF1F0] text-[#D15D5D]";
    case "PENDING":
      return "bg-[#EEF0F5] text-[#6A7083]";
    default:
      return "bg-[#F4F5F8] text-[#7B8090]";
  }
}

const GroupAccountDissolutionVotePage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [userKey, setUserKey] = useState<string | null>(null);
  const [voteDetail, setVoteDetail] =
    useState<GroupDissolutionVoteDetailResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [groupNameFallback, setGroupNameFallback] = useState("Group");

  const groupId = parseGroupId(searchParams.get("groupId"));
  const myMember = voteDetail?.members.find((member) => member.userKey === userKey);
  const myVoteStatus = myMember?.voteStatus ?? "PENDING";
  const isLeader = myMember?.role === "LEADER";
  const canVote =
    voteDetail?.status === "IN_PROGRESS" &&
    !!userKey &&
    myVoteStatus === "PENDING" &&
    !isSubmitting;
  const progress =
    !voteDetail || voteDetail.totalMembers === 0
      ? 0
      : (voteDetail.agreedCount / voteDetail.totalMembers) * 100;

  const loadDetail = async (nextUserKey: string, nextGroupId: number) => {
    const detail = await getGroupDissolutionVoteDetail(nextGroupId, nextUserKey);
    setVoteDetail(detail);
    setGroupNameFallback(detail.groupName);
  };

  useEffect(() => {
    let isMounted = true;

    const initialize = async () => {
      if (!groupId) {
        setErrorMessage("Group id is missing.");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setErrorMessage("");

        const profileResponse = await getMyProfile();
        const nextUserKey = profileResponse.data.userKey;
        const nextGroupName = profileResponse.data.name ?? "Group";

        if (!nextUserKey) {
          throw new Error("userKey is missing.");
        }

        if (!isMounted) {
          return;
        }

        setUserKey(nextUserKey);
        setGroupNameFallback(nextGroupName);
        await loadDetail(nextUserKey, groupId);
      } catch (error) {
        if (!isMounted) {
          return;
        }

        if (error instanceof AxiosError && error.response?.status === 400) {
          setVoteDetail(null);
          setErrorMessage("");
          return;
        }

        console.error(error);
        setErrorMessage("Failed to load the dissolution vote.");
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void initialize();

    return () => {
      isMounted = false;
    };
  }, [groupId]);

  const handlePropose = async () => {
    if (!groupId || !userKey || isSubmitting) {
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage("");
      await proposeGroupDissolution(groupId, {
        leaderUserKey: userKey,
        deadlineDays: 3,
      });
      await loadDetail(userKey, groupId);
    } catch (error) {
      console.error(error);
      if (error instanceof AxiosError) {
        setErrorMessage(
          error.response?.data?.message ??
            "Failed to start the dissolution vote.",
        );
        return;
      }
      setErrorMessage("Failed to start the dissolution vote.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVote = async (agreed: boolean) => {
    if (!voteDetail || !userKey || !canVote) {
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage("");
      await voteGroupDissolution(voteDetail.voteId, { userKey, agreed });
      await loadDetail(userKey, voteDetail.groupId);
    } catch (error) {
      console.error(error);
      if (error instanceof AxiosError) {
        setErrorMessage(
          error.response?.data?.message ?? "Failed to submit the vote.",
        );
        return;
      }
      setErrorMessage("Failed to submit the vote.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      <Header
        title="Group dissolution"
        backgroundClass="bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/65"
      />

      <main className="mx-auto flex w-full max-w-[420px] flex-col gap-4 px-4 pb-4 pt-[84px]">
        {errorMessage ? (
          <div className="rounded-[20px] border border-[#F2D4D4] bg-[#FFF7F7] px-4 py-3 text-[13px] font-medium text-[#C15D5D]">
            {errorMessage}
          </div>
        ) : null}

        {isLoading ? (
          <section className="rounded-[20px] border border-[#ECECF1] bg-white px-5 py-6 text-center text-[14px] font-medium text-[#8B90A0] shadow-[0_8px_24px_rgba(44,49,67,0.04)]">
            Loading dissolution status...
          </section>
        ) : !voteDetail ? (
          <section className="rounded-[24px] border border-[#E7E5DF] bg-white px-5 py-6 shadow-[0_8px_24px_rgba(44,49,67,0.04)]">
            <h1 className="text-[22px] font-bold tracking-[-0.03em] text-[#20253A]">
              Group dissolution vote
            </h1>
            <p className="mt-3 text-[14px] font-medium leading-6 text-[#8B90A0]">
              No dissolution vote is in progress for this group yet. The leader can
              start one, and all members must agree before the group is dissolved.
            </p>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={isLeader ? () => void handlePropose() : () => navigate(-1)}
                disabled={isSubmitting}
                className={`flex h-12 flex-1 items-center justify-center rounded-full text-[15px] font-semibold ${
                  isLeader
                    ? "bg-[#D15D5D] text-white disabled:opacity-50"
                    : "bg-[#ECEAF3] text-[#5E6475]"
                }`}
              >
                {isLeader
                  ? isSubmitting
                    ? "Starting..."
                    : "Start dissolution vote"
                  : "Go back"}
              </button>
            </div>
          </section>
        ) : (
          <>
            <section className="rounded-[24px] border border-[#E7E5DF] bg-white px-5 py-5 shadow-[0_8px_24px_rgba(44,49,67,0.04)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[13px] font-medium text-[#98A2B3]">Group</p>
                  <h1 className="mt-1 text-[24px] font-bold tracking-[-0.03em] text-[#20253A]">
                    {voteDetail.groupName || groupNameFallback}
                  </h1>
                </div>
                <span className="rounded-full bg-[#FFF1F0] px-3 py-1 text-[12px] font-semibold text-[#D15D5D]">
                  {voteDetail.status}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 text-[13px]">
                <div className="rounded-[16px] bg-[#F8F9FC] px-4 py-4">
                  <p className="font-medium text-[#98A2B3]">Deadline</p>
                  <p className="mt-2 font-semibold text-[#20253A]">
                    {formatDateTime(voteDetail.deadline)}
                  </p>
                </div>
                <div className="rounded-[16px] bg-[#F8F9FC] px-4 py-4">
                  <p className="font-medium text-[#98A2B3]">Votes</p>
                  <p className="mt-2 font-semibold text-[#20253A]">
                    Approve {voteDetail.agreedCount} / Reject {voteDetail.rejectedCount}
                  </p>
                </div>
              </div>
            </section>

            <section className="rounded-[24px] border border-[#E7E5DF] bg-white px-5 py-5 shadow-[0_8px_24px_rgba(44,49,67,0.04)]">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-extrabold text-[#2A2E3D]">
                  Member votes
                </h2>
                <span className="rounded-full bg-[#F4F5F8] px-3 py-1 text-[12px] font-semibold text-[#6A7083]">
                  Total {voteDetail.totalMembers}
                </span>
              </div>

              <div className="mt-6 flex items-center justify-between text-[14px] font-bold">
                <span className="text-secondary">
                  {voteDetail.agreedCount} approved
                </span>
                <span className="text-[#B0B3BD]">
                  {voteDetail.pendingCount} pending
                </span>
              </div>

              <div className="mt-3 h-[10px] overflow-hidden rounded-full bg-[#E6E7EB]">
                <div
                  className="h-full rounded-full bg-secondary"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <div className="mt-6 space-y-3">
                {voteDetail.members.map((member) => (
                  <div
                    key={member.userKey}
                    className="flex items-center justify-between rounded-[16px] bg-[#F8F9FC] px-4 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EEF1FF] text-[13px] font-bold text-primary">
                        {getInitials(member.name)}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-semibold text-[#2A2E3D]">
                          {member.name}
                        </p>
                        <p className="mt-1 text-[12px] font-medium text-[#98A2B3]">
                          @{member.userId}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-[12px] font-semibold ${getVoteStatusTone(member.voteStatus)}`}
                    >
                      {getVoteStatusLabel(member.voteStatus)}
                    </span>
                  </div>
                ))}
              </div>

              {myVoteStatus !== "PENDING" ? (
                <p className="mt-5 text-center text-[13px] font-medium text-[#8B90A0]">
                  Your vote: {getVoteStatusLabel(myVoteStatus)}
                </p>
              ) : null}

              <div className="mt-7 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => void handleVote(true)}
                  disabled={!canVote}
                  className="flex h-[84px] flex-col items-center justify-center gap-2 rounded-[16px] bg-secondary text-[#111111] shadow-[0_10px_18px_rgba(168,215,125,0.32)] transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span className="text-[16px] font-extrabold">Approve</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleVote(false)}
                  disabled={!canVote}
                  className="flex h-[84px] flex-col items-center justify-center gap-2 rounded-[16px] border border-[#DFE0E5] bg-[#E8E8EB] text-[#111111] transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span className="text-[16px] font-extrabold">Reject</span>
                </button>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
};

export default GroupAccountDissolutionVotePage;
