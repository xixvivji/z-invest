import { useEffect, useRef, useState } from "react";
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
  getGroupHome,
  proposeGroupDissolution,
  voteGroupDissolution,
} from "@/shared/api/group_account";
import { getMyProfile } from "@/shared/api/profile";
import {
  addConnectCallback,
  removeConnectCallback,
  stompClient,
} from "@/shared/lib/stompClient";
import { Button } from "@/shared/ui/button/Button";
import { Header } from "@/widgets/header/Header";

function parseGroupId(value: string | null) {
  if (!value) return null;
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
  const [isLeaderFallback, setIsLeaderFallback] = useState(false);
  const [groupNameFallback, setGroupNameFallback] = useState("모임");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const groupId = parseGroupId(searchParams.get("groupId"));
  const myMember = voteDetail?.members.find((member) => member.userKey === userKey);
  const myVoteStatus = myMember?.voteStatus ?? "PENDING";
  const isLeader = myMember?.role === "LEADER" || isLeaderFallback;
  const canVote =
    voteDetail?.status === "IN_PROGRESS" &&
    !!userKey &&
    myVoteStatus === "PENDING" &&
    !isSubmitting;
  const canPropose =
    !!groupId &&
    !!userKey &&
    isLeader &&
    !isSubmitting &&
    (!voteDetail || voteDetail.status === "REJECTED");
  const isApproved = voteDetail?.status === "APPROVED";
  const isRejected = voteDetail?.status === "REJECTED";
  const progress =
    !voteDetail || voteDetail.totalMembers === 0
      ? 0
      : (voteDetail.agreedCount / voteDetail.totalMembers) * 100;

  const subscriptionRef = useRef<{ unsubscribe: () => void } | null>(null);
  const userKeyForWs = useRef<string | null>(null);

  const loadDetail = async (nextUserKey: string, nextGroupId: number) => {
    const detail = await getGroupDissolutionVoteDetail(nextGroupId, nextUserKey);
    setVoteDetail(detail);
    setGroupNameFallback(detail.groupName);
    return detail;
  };

  const loadDetailRef = useRef(loadDetail);
  loadDetailRef.current = loadDetail;

  useEffect(() => {
    let isMounted = true;

    const initialize = async () => {
      if (!groupId) {
        setErrorMessage("모임 정보를 찾을 수 없습니다.");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setErrorMessage("");
        setSuccessMessage("");

        const profileResponse = await getMyProfile();
        const nextUserKey = profileResponse.data.userKey;

        if (!nextUserKey) {
          throw new Error("userKey is missing.");
        }

        const groupHome = await getGroupHome(groupId, nextUserKey);

        if (!isMounted) {
          return;
        }

        setUserKey(nextUserKey);
        userKeyForWs.current = nextUserKey;
        setGroupNameFallback(groupHome.groupName || "모임");
        setIsLeaderFallback(groupHome.leader);

        try {
          await loadDetail(nextUserKey, groupId);
        } catch (error) {
          if (
            error instanceof AxiosError &&
            error.response?.status === 400 &&
            isMounted
          ) {
            setVoteDetail(null);
            return;
          }

          throw error;
        }
      } catch (error) {
        if (!isMounted) {
          return;
        }

        console.error(error);
        if (error instanceof AxiosError) {
          setErrorMessage(
            error.response?.data?.message ??
              "모임 해산 투표 정보를 불러오지 못했습니다.",
          );
        } else {
          setErrorMessage("모임 해산 투표 정보를 불러오지 못했습니다.");
        }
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

  useEffect(() => {
    if (!groupId) return;

    const subscribe = () => {
      if (subscriptionRef.current || !stompClient.connected) return;

      subscriptionRef.current = stompClient.subscribe(
        `/topic/group/${groupId}/vote`,
        (frame) => {
          try {
            const payload = JSON.parse(frame.body) as {
              event: string;
              status?: string;
            };

            if (
              payload.event === "VOTE_APPROVED" ||
              payload.event === "VOTE_REJECTED" ||
              payload.event === "VOTE_UPDATED"
            ) {
              const key = userKeyForWs.current;
              if (key) {
                void loadDetailRef.current(key, groupId);
              }
            }
          } catch (e) {
            console.error("Failed to parse dissolution-vote ws payload", e);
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
  }, [groupId]);

  const handlePropose = async () => {
    if (!groupId || !userKey || !canPropose) {
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage("");
      setSuccessMessage("");

      await proposeGroupDissolution(groupId, {
        leaderUserKey: userKey,
        deadlineDays: 3,
      });
      await loadDetail(userKey, groupId);
      setSuccessMessage("모임 해산 투표가 시작되었습니다.");
    } catch (error) {
      console.error(error);
      if (error instanceof AxiosError) {
        setErrorMessage(
          error.response?.data?.message ?? "모임 해산 투표 시작에 실패했습니다.",
        );
      } else {
        setErrorMessage("모임 해산 투표 시작에 실패했습니다.");
      }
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
      setSuccessMessage("");

      await voteGroupDissolution(voteDetail.voteId, { userKey, agreed });
      const updatedDetail = await loadDetail(userKey, voteDetail.groupId);

      if (updatedDetail.status === "APPROVED") {
        navigate("/group-account/list", {
          replace: true,
          state: { successMessage: "모임 해산이 완료되었습니다." },
        });
        return;
      }

      if (updatedDetail.status === "REJECTED") {
        setSuccessMessage("해산 투표가 거절되었습니다.");
        return;
      }

      setSuccessMessage("투표가 반영되었습니다.");
    } catch (error) {
      console.error(error);
      if (error instanceof AxiosError) {
        setErrorMessage(
          error.response?.data?.message ?? "해산 투표 처리에 실패했습니다.",
        );
      } else {
        setErrorMessage("해산 투표 처리에 실패했습니다.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Header
        title="모임 해산 투표"
        backgroundClass="bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/65"
      />

      <main className="mx-auto flex w-full max-w-[420px] flex-col gap-4 px-4 pb-4 pt-[84px]">
        {errorMessage ? (
          <div className="rounded-[20px] border border-[#F2D4D4] bg-[#FFF7F7] px-4 py-3 text-[13px] font-medium text-[#C15D5D]">
            {errorMessage}
          </div>
        ) : null}

        {successMessage ? (
          <div className="rounded-[20px] border border-[#D6ECD6] bg-[#F5FFF5] px-4 py-3 text-[13px] font-medium text-[#4B8F55]">
            {successMessage}
          </div>
        ) : null}

        {isLoading ? (
          <section className="rounded-[20px] border border-[#ECECF1] bg-white px-5 py-6 text-center text-[14px] font-medium text-[#8B90A0] shadow-[0_8px_24px_rgba(44,49,67,0.04)]">
            해산 투표 정보를 불러오는 중입니다.
          </section>
        ) : !voteDetail ? (
          <section className="rounded-[24px] border border-[#E7E5DF] bg-white px-5 py-6 shadow-[0_8px_24px_rgba(44,49,67,0.04)]">
            <h1 className="text-[22px] font-bold tracking-[-0.03em] text-[#20253A]">
              모임 해산 투표
            </h1>
            <p className="mt-3 text-[14px] font-medium leading-6 text-[#8B90A0]">
              아직 진행 중인 해산 투표가 없습니다. 리더는 해산 투표를 새로
              시작할 수 있고, 멤버는 리더가 투표를 시작한 뒤 참여할 수
              있습니다.
            </p>

            <div className="mt-6 flex gap-3">
              {isLeader ? (
                <Button
                  type="button"
                  width="full"
                  onClick={() => void handlePropose()}
                  className="h-12 rounded-full bg-[#D15D5D] text-white disabled:opacity-50"
                  disabled={!canPropose}
                >
                  {isSubmitting ? "제안 중..." : "그룹 해산 제안"}
                </Button>
              ) : (
                <Button
                  type="button"
                  width="full"
                  variant="secondary"
                  onClick={() => navigate(-1)}
                  className="h-12 rounded-full"
                >
                  돌아가기
                </Button>
              )}
            </div>
          </section>
        ) : (
          <>
            <section className="rounded-[24px] border border-[#E7E5DF] bg-white px-5 py-5 shadow-[0_8px_24px_rgba(44,49,67,0.04)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[13px] font-medium text-[#98A2B3]">모임</p>
                  <h1 className="mt-1 text-[24px] font-bold tracking-[-0.03em] text-[#20253A]">
                    {voteDetail.groupName || groupNameFallback}
                  </h1>
                </div>
                <span className="rounded-full bg-[#FFF1F0] px-3 py-1 text-[12px] font-semibold text-[#D15D5D]">
                  {getVoteStatusLabel(voteDetail.status)}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 text-[13px]">
                <div className="rounded-[16px] bg-[#F8F9FC] px-4 py-4">
                  <p className="font-medium text-[#98A2B3]">마감 시각</p>
                  <p className="mt-2 font-semibold text-[#20253A]">
                    {formatDateTime(voteDetail.deadline)}
                  </p>
                </div>
                <div className="rounded-[16px] bg-[#F8F9FC] px-4 py-4">
                  <p className="font-medium text-[#98A2B3]">투표 현황</p>
                  <p className="mt-2 font-semibold text-[#20253A]">
                    찬성 {voteDetail.agreedCount} / 반대 {voteDetail.rejectedCount}
                  </p>
                </div>
              </div>

              {isApproved ? (
                <div className="mt-4 rounded-[16px] bg-[#F5FFF5] px-4 py-4 text-[14px] font-medium text-[#4B8F55]">
                  해산 투표가 승인되어 모임이 해산되었습니다.
                </div>
              ) : null}

              {isRejected ? (
                <div className="mt-4 rounded-[16px] bg-[#FFF7F7] px-4 py-4 text-[14px] font-medium text-[#C15D5D]">
                  해산 투표가 거절되었습니다.
                </div>
              ) : null}
            </section>

            <section className="rounded-[24px] border border-[#E7E5DF] bg-white px-5 py-5 shadow-[0_8px_24px_rgba(44,49,67,0.04)]">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-extrabold text-[#2A2E3D]">
                  멤버 투표 현황
                </h2>
                <span className="rounded-full bg-[#F4F5F8] px-3 py-1 text-[12px] font-semibold text-[#6A7083]">
                  총 {voteDetail.totalMembers}명
                </span>
              </div>

              <div className="mt-6 flex items-center justify-between text-[14px] font-bold">
                <span className="text-secondary">찬성 {voteDetail.agreedCount}명</span>
                <span className="text-[#B0B3BD]">대기 {voteDetail.pendingCount}명</span>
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

              {myVoteStatus !== "PENDING" && voteDetail.status === "IN_PROGRESS" ? (
                <p className="mt-5 text-center text-[13px] font-medium text-[#8B90A0]">
                  내 투표: {getVoteStatusLabel(myVoteStatus)}
                </p>
              ) : null}

              {voteDetail.status === "IN_PROGRESS" ? (
                <div className="mt-7 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => void handleVote(true)}
                    disabled={!canVote}
                    className="flex h-[84px] flex-col items-center justify-center gap-2 rounded-[16px] bg-secondary text-[#111111] shadow-[0_10px_18px_rgba(168,215,125,0.32)] transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <span className="text-[16px] font-extrabold">찬성</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleVote(false)}
                    disabled={!canVote}
                    className="flex h-[84px] flex-col items-center justify-center gap-2 rounded-[16px] border border-[#DFE0E5] bg-[#E8E8EB] text-[#111111] transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <span className="text-[16px] font-extrabold">반대</span>
                  </button>
                </div>
              ) : null}

              {isRejected && isLeader ? (
                <div className="mt-6">
                  <Button
                    type="button"
                    width="full"
                    onClick={() => void handlePropose()}
                    className="h-12 rounded-full bg-[#D15D5D] text-white disabled:opacity-50"
                    disabled={!canPropose}
                  >
                    {isSubmitting ? "재제안 중..." : "다시 해산 제안"}
                  </Button>
                </div>
              ) : null}

              {isApproved ? (
                <div className="mt-6">
                  <Button
                    type="button"
                    width="full"
                    onClick={() => navigate("/group-account/list")}
                    className="h-12 rounded-full"
                  >
                    모임 목록으로 이동
                  </Button>
                </div>
              ) : null}
            </section>
          </>
        )}
      </main>
    </div>
  );
};

export default GroupAccountDissolutionVotePage;
