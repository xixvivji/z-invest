import { useEffect, useRef, useState } from "react";
import { AxiosError } from "axios";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  formatDateTime,
  getInitials,
  getVoteStatusLabel,
} from "@/pages/group-account/shared/groupAccountUtils";
import type { GroupVoteDetailResponse } from "@/shared/api/group_account";
import {
  getGroupHome,
  getGroupVoteDetail,
  voteGroupInvest,
} from "@/shared/api/group_account";
import { getMyProfile } from "@/shared/api/profile";
import approveIcon from "@/shared/assets/icons/approve.svg";
import rejectIcon from "@/shared/assets/icons/reject.svg";
import {
  addConnectCallback,
  removeConnectCallback,
  stompClient,
} from "@/shared/lib/stompClient";
import { Header } from "@/widgets/header/Header";

function parseVoteId(value: string | null) {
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

const GroupAccountVoteProgressPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [userKey, setUserKey] = useState<string | null>(null);
  const [memberAvatarMap, setMemberAvatarMap] = useState<
    Record<string, string | null>
  >({});
  const [voteDetail, setVoteDetail] = useState<GroupVoteDetailResponse | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const voteId = parseVoteId(searchParams.get("voteId"));
  const myMember = voteDetail?.members.find((member) => member.userKey === userKey);
  const myVoteStatus = myMember?.voteStatus ?? "PENDING";
  const canVote =
    voteDetail?.status === "IN_PROGRESS" &&
    !!userKey &&
    myVoteStatus === "PENDING" &&
    !isSubmitting;
  const progress =
    !voteDetail || voteDetail.totalMembers === 0
      ? 0
      : (voteDetail.agreedCount / voteDetail.totalMembers) * 100;
  const proposerName =
    voteDetail?.members.find(
      (member) => member.userKey === voteDetail.proposerUserKey,
    )?.name ?? "멤버";
  const proposerAvatarUrl =
    (voteDetail?.proposerUserKey &&
      memberAvatarMap[voteDetail.proposerUserKey] &&
      memberAvatarMap[voteDetail.proposerUserKey]) ||
    null;

  useEffect(() => {
    let isMounted = true;

    const loadVote = async () => {
      if (!voteId) {
        setErrorMessage("유효한 투표 정보가 없습니다.");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setErrorMessage("");
        setMemberAvatarMap({});

        const [profileResponse, detailResponse] = await Promise.all([
          getMyProfile(),
          getGroupVoteDetail(voteId),
        ]);

        if (!isMounted) {
          return;
        }

        const nextUserKey = profileResponse.data.userKey ?? null;
        setUserKey(nextUserKey);
        setVoteDetail(detailResponse);

        if (nextUserKey) {
          try {
            const groupHome = await getGroupHome(detailResponse.groupId, nextUserKey);

            if (!isMounted) {
              return;
            }

            setMemberAvatarMap(
              Object.fromEntries(
                (groupHome.members ?? []).map((member) => [
                  member.userKey,
                  member.avatarUrl ?? null,
                ]),
              ),
            );
          } catch (avatarError) {
            console.error(avatarError);
          }
        }
      } catch (error) {
        if (!isMounted) {
          return;
        }

        console.error(error);
        setErrorMessage("투표 정보를 불러오지 못했습니다.");
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void loadVote();

    return () => {
      isMounted = false;
    };
  }, [voteId]);

  const groupId = voteDetail?.groupId ?? null;
  const subscriptionRef = useRef<{ unsubscribe: () => void } | null>(null);

  useEffect(() => {
    if (!groupId || !voteId) return;

    const subscribe = () => {
      if (subscriptionRef.current || !stompClient.connected) return;

      subscriptionRef.current = stompClient.subscribe(
        `/topic/group/${groupId}/invest-vote`,
        (frame) => {
          try {
            const payload = JSON.parse(frame.body) as {
              event: string;
              voteId?: number;
              status?: string;
            };

            if (payload.voteId !== undefined && payload.voteId !== voteId) return;

            if (payload.event === "INVEST_VOTE_REJECTED") {
              navigate(`/group-account/vote-fail?voteId=${voteId}`);
              return;
            }

            if (
              payload.event === "INVEST_VOTE_UNANIMOUS_APPROVED" ||
              payload.event === "INVEST_EXECUTION_CONFIRMED"
            ) {
              navigate(`/group-account/vote-success?voteId=${voteId}`);
              return;
            }

            if (payload.event === "INVEST_VOTE_UPDATED") {
              void getGroupVoteDetail(voteId).then((updated) => setVoteDetail(updated));
            }
          } catch (e) {
            console.error("Failed to parse invest-vote ws payload", e);
          }
        },
      );
    };

    subscribe();
    addConnectCallback(subscribe);

    return () => {
      removeConnectCallback(subscribe);
      subscriptionRef.current?.unsubscribe();
      subscriptionRef.current = null;
    };
  }, [groupId, voteId, navigate]);

  const handleVote = async (agreed: boolean) => {
    if (!voteId || !userKey || !canVote) {
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage("");

      await voteGroupInvest(voteId, { userKey, agreed });
      const updatedVote = await getGroupVoteDetail(voteId);
      setVoteDetail(updatedVote);

      if (updatedVote.status === "REJECTED") {
        navigate(`/group-account/vote-fail?voteId=${voteId}`);
        return;
      }

      if (
        updatedVote.status === "AWAITING_EXECUTION_CONFIRM" ||
        updatedVote.status === "EXECUTED"
      ) {
        navigate(`/group-account/vote-success?voteId=${voteId}`);
      }
    } catch (error) {
      console.error(error);

      if (error instanceof AxiosError) {
        setErrorMessage(
          error.response?.data?.message ?? "투표 처리 중 오류가 발생했습니다.",
        );
        return;
      }

      setErrorMessage("투표 처리 중 오류가 발생했습니다.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      <Header
        title="투표 진행"
        backgroundClass="bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/65"
      />

      <main className="mx-auto flex w-full max-w-[420px] flex-col gap-4 px-4 pb-4 pt-[84px]">
        {errorMessage ? (
          <div className="rounded-[20px] border border-[#F2D4D4] bg-[#FFF7F7] px-4 py-3 text-[13px] font-medium text-[#C15D5D]">
            {errorMessage}
          </div>
        ) : null}

        {isLoading || !voteDetail ? (
          <section className="rounded-[20px] border border-[#ECECF1] bg-white px-5 py-6 text-center text-[14px] font-medium text-[#8B90A0] shadow-[0_8px_24px_rgba(44,49,67,0.04)]">
            투표 정보를 불러오는 중입니다.
          </section>
        ) : (
          <>
            <section className="px-1">
              <div className="flex items-center gap-3">
                <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-[18px] bg-[#F3D9CE] text-[16px] font-bold text-[#6A4C43]">
                  {proposerAvatarUrl ? (
                    <img
                      src={proposerAvatarUrl}
                      alt={proposerName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    getInitials(proposerName)
                  )}
                </div>

                <div>
                  <p className="text-[15px] font-bold text-[#70707D]">
                    {proposerName}님의 제안
                  </p>
                  <p className="mt-1 text-[14px] font-medium text-[#B0B0B8]">
                    {formatDateTime(voteDetail.createdAt)}
                  </p>
                </div>
              </div>

              <h1 className="mt-4 text-[24px] font-bold tracking-[-0.04em] text-[#2C2C31]">
                {voteDetail.stockName} 투자 제안
              </h1>
              <p className="mt-2 text-[14px] font-medium text-[#8B90A0]">
                {voteDetail.title}
              </p>
            </section>

            <section className="rounded-[20px] bg-gray-100 px-4 py-5">
              <p className="text-[14px] font-semibold leading-7 text-[#4F5057]">
                {voteDetail.reason || "제안 사유가 아직 등록되지 않았습니다."}
              </p>
            </section>

            <section className="rounded-[24px] border border-[#E7E5DF] bg-white px-5 py-5 shadow-[0_8px_24px_rgba(44,49,67,0.04)]">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-extrabold text-[#2A2E3D]">
                  투표 현황
                </h2>
                <span className="rounded-full bg-[#F4F5F8] px-3 py-1 text-[12px] font-semibold text-[#6A7083]">
                  총 {voteDetail.totalMembers}명
                </span>
              </div>

              <div className="mt-6 flex items-center justify-between text-[14px] font-bold">
                <span className="text-secondary">
                  {voteDetail.agreedCount}명 찬성
                </span>
                <span className="text-[#B0B3BD]">
                  {voteDetail.pendingCount}명 대기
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
                      <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-[#EEF1FF] text-[13px] font-bold text-primary">
                        {memberAvatarMap[member.userKey] ? (
                          <img
                            src={memberAvatarMap[member.userKey] ?? ""}
                            alt={member.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          getInitials(member.name)
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-semibold text-[#2A2E3D]">
                          {member.name}
                        </p>
                        <p className="mt-1 text-[12px] font-medium text-[#98A2B3]">
                          {member.displayName ?? member.userId}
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
                  내 투표: {getVoteStatusLabel(myVoteStatus)}
                </p>
              ) : null}

              <div className="mt-7 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => void handleVote(true)}
                  disabled={!canVote}
                  className="flex h-[84px] flex-col items-center justify-center gap-2 rounded-[16px] bg-secondary text-[#111111] shadow-[0_10px_18px_rgba(168,215,125,0.32)] transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <img src={approveIcon} alt="" className="h-7 w-7" />
                  <span className="text-[16px] font-extrabold">찬성</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleVote(false)}
                  disabled={!canVote}
                  className="flex h-[84px] flex-col items-center justify-center gap-2 rounded-[16px] border border-[#DFE0E5] bg-[#E8E8EB] text-[#111111] transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <img src={rejectIcon} alt="" className="h-7 w-7" />
                  <span className="text-[16px] font-extrabold">반대</span>
                </button>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
};

export default GroupAccountVoteProgressPage;
