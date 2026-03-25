import { useEffect, useRef, useState } from "react";
import { AxiosError } from "axios";
import { useNavigate } from "react-router-dom";
import {
  formatDate,
  formatKRW,
  getDaysSince,
  getGroupStatusLabel,
  getInitials,
} from "@/pages/group-account/shared/groupAccountUtils";
import type {
  GroupAccountSummary,
  GroupInvitationResponse,
} from "@/shared/api/group_account";
import {
  acceptGroupInvitation,
  getGroupAccounts,
  getGroupInvitations,
  rejectGroupInvitation,
} from "@/shared/api/group_account";
import { getMyProfile } from "@/shared/api/profile";
import penIcon from "@/shared/assets/icons/pen.svg";
import trashIcon from "@/shared/assets/icons/trash.svg";
import { Header } from "@/widgets/header/Header";

function ChevronRightIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-[18px] w-[18px]"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
  );
}

function GroupCard({
  group,
  isLeader,
  onClick,
  onEdit,
  onManage,
  onDelete,
}: {
  group: GroupAccountSummary;
  isLeader: boolean;
  onClick: () => void;
  onEdit: () => void;
  onManage: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="w-full rounded-[30px] border border-[#E6E8EE] bg-white shadow-[0_2px_10px_rgba(31,36,53,0.04)]">
      <button
        type="button"
        onClick={onClick}
        className="w-full px-4 py-4 text-left"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-[64px] w-[64px] items-center justify-center overflow-hidden rounded-[20px] bg-[#F0EEFF] text-[18px] font-bold text-primary">
            {group.groupImageUrl ? (
              <img
                src={group.groupImageUrl}
                alt={group.groupName}
                className="h-full w-full object-cover"
              />
            ) : (
              getInitials(group.groupName)
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-[#F0EEFF] px-2 py-1 text-[10px] font-medium text-[#8D84F4]">
                {isLeader ? "방장" : "멤버"}
              </span>
              <span className="rounded-full bg-[#EEF1F6] px-2 py-1 text-[10px] font-medium text-[#6A7083]">
                {getGroupStatusLabel(group.status)}
              </span>
            </div>

            <h3 className="mt-2 truncate text-[15px] font-semibold tracking-[-0.02em] text-[#2B3040]">
              {group.groupName}
            </h3>

            <p className="mt-1 truncate text-[12px] font-medium text-[#8B92A3]">
              {group.stockAccountNumber}
            </p>

            <p className="mt-2 text-[12px] font-medium text-[#6A7083]">
              예치금 {formatKRW(group.cashBalance)} · D+{getDaysSince(group.createdAt) ?? 0}일
            </p>
          </div>

          <span className="shrink-0 text-[#A8AEBC]" aria-hidden="true">
            <ChevronRightIcon />
          </span>
        </div>
      </button>

      {isLeader && (
        <div className="flex gap-2 border-t border-[#F0F1F5] px-4 pb-4 pt-3">
          <button
            type="button"
            onClick={onEdit}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#F7F8FB] py-2 text-[13px] font-semibold text-[#5E6475] active:opacity-70"
          >
            <img src={penIcon} alt="" aria-hidden="true" className="h-3.5 w-3.5" />
            수정
          </button>
          <button
            type="button"
            onClick={onManage}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#F7F8FB] py-2 text-[13px] font-semibold text-[#5E6475] active:opacity-70"
          >
            <img src={penIcon} alt="" aria-hidden="true" className="h-3.5 w-3.5" />
            통장 관리
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#FFF2F2] py-2 text-[13px] font-semibold text-[#D15D5D] active:opacity-70"
          >
            <img src={trashIcon} alt="" aria-hidden="true" className="h-3.5 w-3.5" />
            삭제
          </button>
        </div>
      )}
    </div>
  );
}

function InvitationCard({
  invitation,
  isSubmitting,
  onAccept,
  onReject,
}: {
  invitation: GroupInvitationResponse;
  isSubmitting: boolean;
  onAccept: () => void;
  onReject: () => void;
}) {
  return (
    <div className="rounded-[24px] border border-[#E6E8EE] bg-white px-4 py-4 shadow-[0_2px_10px_rgba(31,36,53,0.04)]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[15px] font-semibold text-[#2B3040]">
            {invitation.group.groupName}
          </p>
          <p className="mt-1 text-[12px] font-medium text-[#8B92A3]">
            {invitation.group.stockAccountNumber}
          </p>
          <p className="mt-2 text-[12px] font-medium text-[#6A7083]">
            초대일 {formatDate(invitation.createdAt)}
          </p>
        </div>
        <span className="rounded-full bg-[#F4F5F8] px-3 py-1 text-[11px] font-semibold text-[#6A7083]">
          대기중
        </span>
      </div>

      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={onReject}
          disabled={isSubmitting}
          className="flex h-10 flex-1 items-center justify-center rounded-full border border-[#DFE0E5] bg-[#F7F8FB] text-[14px] font-semibold text-[#5E6475] disabled:opacity-50"
        >
          거절
        </button>
        <button
          type="button"
          onClick={onAccept}
          disabled={isSubmitting}
          className="flex h-10 flex-1 items-center justify-center rounded-full bg-primary text-[14px] font-semibold text-white disabled:opacity-50"
        >
          수락
        </button>
      </div>
    </div>
  );
}

const GroupAccountListPage = () => {
  const navigate = useNavigate();
  const isMountedRef = useRef(true);
  const [profileName, setProfileName] = useState("사용자");
  const [profileUserId, setProfileUserId] = useState("");
  const [profileImageUrl, setProfileImageUrl] = useState<string | null>(null);
  const [userKey, setUserKey] = useState<string | null>(null);
  const [groups, setGroups] = useState<GroupAccountSummary[]>([]);
  const [invitations, setInvitations] = useState<GroupInvitationResponse[]>([]);
  const [isGroupLoading, setIsGroupLoading] = useState(true);
  const [isInvitationLoading, setIsInvitationLoading] = useState(true);
  const [submittingInvitationId, setSubmittingInvitationId] = useState<
    number | null
  >(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [groupErrorMessage, setGroupErrorMessage] = useState("");
  const [invitationErrorMessage, setInvitationErrorMessage] = useState("");

  const loadGroups = async (
    nextUserKey: string,
    options?: { showLoading?: boolean },
  ) => {
    const { showLoading = true } = options ?? {};

    if (showLoading) {
      setIsGroupLoading(true);
    }
    setGroupErrorMessage("");

    try {
      const accounts = await getGroupAccounts(nextUserKey);

      if (!isMountedRef.current) {
        return;
      }

      setGroups(accounts.groups ?? []);
    } catch (error) {
      if (!isMountedRef.current) {
        return;
      }

      console.error(error);
      setGroupErrorMessage("모임 계좌 목록을 불러오지 못했습니다.");
    } finally {
      if (showLoading && isMountedRef.current) {
        setIsGroupLoading(false);
      }
    }
  };

  const loadInvitations = async (
    nextUserId: string,
    options?: { showLoading?: boolean },
  ) => {
    const { showLoading = true } = options ?? {};

    if (showLoading) {
      setIsInvitationLoading(true);
    }
    setInvitationErrorMessage("");

    try {
      const invitationList = await getGroupInvitations(nextUserId);

      if (!isMountedRef.current) {
        return;
      }

      setInvitations(invitationList ?? []);
    } catch (error) {
      if (!isMountedRef.current) {
        return;
      }

      console.error(error);
      if (error instanceof AxiosError) {
        setInvitationErrorMessage(
          error.response?.data?.message ?? "받은 초대를 불러오지 못했습니다.",
        );
      } else {
        setInvitationErrorMessage("받은 초대를 불러오지 못했습니다.");
      }
    } finally {
      if (showLoading && isMountedRef.current) {
        setIsInvitationLoading(false);
      }
    }
  };

  useEffect(() => {
    isMountedRef.current = true;

    const initialize = async () => {
      try {
        setErrorMessage("");
        setGroupErrorMessage("");
        setInvitationErrorMessage("");

        const profileResponse = await getMyProfile();
        const profile = profileResponse.data;

        if (!profile.userKey) {
          throw new Error("금융 userKey가 없습니다.");
        }

        if (!isMountedRef.current) {
          return;
        }

        setProfileName(profile.name || "사용자");
        setProfileUserId(profile.userId || "");
        setProfileImageUrl(profile.profileImageUrl ?? null);
        setUserKey(profile.userKey);

        const requests: Promise<unknown>[] = [loadGroups(profile.userKey)];

        if (profile.userId) {
          requests.push(loadInvitations(profile.userId));
        } else {
          setIsInvitationLoading(false);
          setInvitationErrorMessage(
            "사용자 ID를 확인할 수 없어 받은 초대를 불러오지 못했습니다.",
          );
        }

        await Promise.allSettled(requests);
      } catch (error) {
        if (!isMountedRef.current) {
          return;
        }

        console.error(error);
        setErrorMessage("모임 관리 정보를 불러오지 못했습니다.");
        setGroups([]);
        setInvitations([]);
        setIsGroupLoading(false);
        setIsInvitationLoading(false);
      }
    };

    void initialize();

    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const handleInvitationAction = async (
    invitationId: number,
    action: "accept" | "reject",
  ) => {
    if (!userKey || submittingInvitationId !== null) {
      return;
    }

    try {
      setSubmittingInvitationId(invitationId);
      setErrorMessage("");
      setInvitationErrorMessage("");

      if (action === "accept") {
        await acceptGroupInvitation(invitationId, { userKey });
      } else {
        await rejectGroupInvitation(invitationId, { userKey });
      }

      if (!isMountedRef.current) {
        return;
      }

      setInvitations((current) =>
        current.filter((invitation) => invitation.id !== invitationId),
      );

      const refreshRequests: Promise<unknown>[] = [
        loadGroups(userKey, { showLoading: false }),
      ];

      if (profileUserId) {
        refreshRequests.push(
          loadInvitations(profileUserId, { showLoading: false }),
        );
      }

      await Promise.allSettled(refreshRequests);
    } catch (error) {
      console.error(error);

      if (error instanceof AxiosError) {
        setErrorMessage(
          error.response?.data?.message ?? "초대 처리 중 오류가 발생했습니다.",
        );
      } else {
        setErrorMessage("초대 처리 중 오류가 발생했습니다.");
      }
    } finally {
      if (isMountedRef.current) {
        setSubmittingInvitationId(null);
      }
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Header
        backgroundClass="bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/65"
        title={
          <span className="text-[17px] font-semibold tracking-[-0.02em] text-[#1F2435]">
            모임 관리
          </span>
        }
      />

      <main className="mx-auto w-full max-w-[360px] px-4 pb-[calc(88px+env(safe-area-inset-bottom,0px))] pt-[72px]">
        <section className="flex items-center gap-4 py-3">
          <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border border-[#D8DBE3] bg-[#F7F8FB] text-[18px] font-bold text-primary">
            {profileImageUrl ? (
              <img
                src={profileImageUrl}
                alt={profileName}
                className="h-full w-full object-cover"
              />
            ) : (
              getInitials(profileName)
            )}
          </div>

          <div className="min-w-0">
            <p className="text-[17px] font-semibold tracking-[-0.02em] text-[#1F2435]">
              {profileName}
            </p>
            <p className="mt-1 text-[11px] font-medium text-[#7B8192]">
              {profileUserId ? `@${profileUserId}` : "내 모임 계좌 목록"}
            </p>
          </div>
        </section>

        {errorMessage ? (
          <div className="mt-4 rounded-[20px] border border-[#F2D4D4] bg-[#FFF7F7] px-4 py-3 text-[13px] font-medium text-[#C15D5D]">
            {errorMessage}
          </div>
        ) : null}

        <section className="mt-4 space-y-6">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-[#1F2435]">
                받은 초대
              </h2>
              <span className="text-[12px] font-medium text-[#8B92A3]">
                총 {invitations.length}건
              </span>
            </div>

            {isInvitationLoading ? (
              <div className="rounded-[24px] border border-[#E6E8EE] bg-white px-5 py-6 text-center text-[14px] font-medium text-[#8B90A0] shadow-[0_2px_10px_rgba(31,36,53,0.04)]">
                초대 목록을 불러오는 중입니다.
              </div>
            ) : invitationErrorMessage ? (
              <div className="rounded-[24px] border border-[#F2D4D4] bg-[#FFF7F7] px-5 py-6 text-center text-[14px] font-medium text-[#C15D5D]">
                {invitationErrorMessage}
              </div>
            ) : invitations.length ? (
              <div className="space-y-3">
                {invitations.map((invitation) => (
                  <InvitationCard
                    key={invitation.id}
                    invitation={invitation}
                    isSubmitting={submittingInvitationId === invitation.id}
                    onAccept={() => {
                      void handleInvitationAction(invitation.id, "accept");
                    }}
                    onReject={() => {
                      void handleInvitationAction(invitation.id, "reject");
                    }}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-[24px] border border-dashed border-[#D8DCE8] bg-[#FAFBFD] px-5 py-6 text-center text-[14px] font-medium text-[#8B90A0]">
                대기 중인 초대가 없습니다.
              </div>
            )}
          </div>

          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-[#1F2435]">
                내 모임 계좌
              </h2>
              <span className="text-[12px] font-medium text-[#8B92A3]">
                총 {groups.length}개
              </span>
            </div>

            {isGroupLoading ? (
              <div className="rounded-[24px] border border-[#E6E8EE] bg-white px-5 py-6 text-center text-[14px] font-medium text-[#8B90A0] shadow-[0_2px_10px_rgba(31,36,53,0.04)]">
                모임 목록을 불러오는 중입니다.
              </div>
            ) : groupErrorMessage ? (
              <div className="rounded-[24px] border border-[#F2D4D4] bg-[#FFF7F7] px-5 py-6 text-center text-[14px] font-medium text-[#C15D5D]">
                {groupErrorMessage}
              </div>
            ) : groups.length ? (
              <div className="space-y-4">
                {groups.map((group) => (
                  <GroupCard
                    key={group.groupId}
                    group={group}
                    isLeader={group.leaderUserKey === userKey}
                    onClick={() =>
                      navigate(`/group-account?groupId=${group.groupId}`)
                    }
                    onEdit={() =>
                      navigate(`/group-account?groupId=${group.groupId}`)
                    }
                    onManage={() =>
                      navigate(`/group-account?groupId=${group.groupId}`)
                    }
                    onDelete={() =>
                      navigate(`/group-account/dissolution-vote?groupId=${group.groupId}`)
                    }
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-[24px] border border-dashed border-[#D8DCE8] bg-[#FAFBFD] px-5 py-6 text-center text-[14px] font-medium text-[#8B90A0]">
                아직 참여 중인 모임이 없습니다.
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => navigate("/group-account/create")}
            className="flex w-full flex-col items-center justify-center gap-2 rounded-[30px] border-2 border-dashed border-[#D8D4F7] bg-transparent px-4 py-4 text-[#8B84F4]"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F0EEFF]">
              <PlusIcon />
            </div>
            <span className="text-[14px] font-medium">새 모임 만들기</span>
          </button>
        </section>
      </main>
    </div>
  );
};

export default GroupAccountListPage;
