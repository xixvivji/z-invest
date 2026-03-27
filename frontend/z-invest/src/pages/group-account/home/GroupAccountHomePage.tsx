import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type TouchEvent,
} from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { InviteMembersModal } from "@/pages/group-account/shared/InviteMembersModal";
import type {
  InviteFriendItem,
  SentInviteItem,
} from "@/pages/group-account/shared/groupAccountTypes";
import {
  formatAccountNumber,
  formatDate,
  formatDateTime,
  formatKRW,
  getGroupRoleLabel,
  getInitials,
  getProposalStatusLabel,
} from "@/pages/group-account/shared/groupAccountUtils";
import type {
  GroupAccountsPersonalAccount,
  GroupAccountSummary,
  GroupFundResponse,
  GroupHomeProposal,
  GroupHomeResponse,
  GroupInvitationResponse,
} from "@/shared/api/group_account";
import {
  acceptGroupInvitation,
  rejectGroupInvitation,
  fundGroupAccount,
  getGroupAccounts,
  getGroupHome,
  getGroupImagePresignedUrl,
  getGroupInviteCandidates,
  getGroupInvitations,
  getPendingSentGroupInvitations,
  inviteGroupMember,
  cancelGroupInvitation,
  updateGroupImage,
} from "@/shared/api/group_account";
import { getMyProfile } from "@/shared/api/profile";
import investSuggestIcon from "@/shared/assets/icons/invest_suggest.svg";
import portfolioIcon from "@/shared/assets/icons/portfolio.svg";
import sendIcon from "@/shared/assets/icons/Send.svg";
import { cn } from "@/shared/lib/utils/cn";
import { Button } from "@/shared/ui/button/Button";
import { Header } from "@/widgets/header/Header";
import { getIconStyle } from "@/widgets/header/getIconStyle";

function getProposalStatusClassName(status: string) {
  switch (status) {
    case "IN_PROGRESS":
      return "bg-[#EEF0F5] text-[#6A7083]";
    case "AWAITING_EXECUTION_CONFIRM":
      return "bg-[#EEF6FF] text-[#4F79D7]";
    case "EXECUTED":
      return "bg-[#E8F7EA] text-[#4B9B67]";
    case "REJECTED":
    case "CANCELED":
      return "bg-[#FFF1F0] text-[#D15D5D]";
    default:
      return "bg-[#F4F5F8] text-[#7B8090]";
  }
}

function parseGroupId(value: string | null) {
  if (!value) {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function normalizeFundAmountInput(value: string) {
  const digitsOnly = value.replace(/\D/g, "");
  return digitsOnly.replace(/^0+(?=\d)/, "");
}

function formatFundAmountInput(value: string) {
  const normalized = normalizeFundAmountInput(value);
  return normalized.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

const GROUP_CARD_FRAME_CLASS_NAME =
  "relative flex aspect-[328/200] w-full overflow-hidden rounded-[26px] px-6 py-5";

const GROUP_CARD_CONTENT_CLASS_NAME =
  "relative z-10 flex h-full w-full flex-col justify-between";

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

const GroupAccountHomePage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [fundModalOpen, setFundModalOpen] = useState(false);
  const [invitedIds, setInvitedIds] = useState<string[]>([]);
  const [inviteCandidates, setInviteCandidates] = useState<InviteFriendItem[]>(
    [],
  );
  const [sentInvites, setSentInvites] = useState<SentInviteItem[]>([]);
  const [inviteSearchQuery, setInviteSearchQuery] = useState("");
  const [isInviting, setIsInviting] = useState(false);
  const [isUpdatingImage, setIsUpdatingImage] = useState(false);
  const [fundAmount, setFundAmount] = useState("");
  const [isFunding, setIsFunding] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isListLoading, setIsListLoading] = useState(true);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [isInvitationLoading, setIsInvitationLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [invitationErrorMessage, setInvitationErrorMessage] = useState("");
  const [userKey, setUserKey] = useState<string | null>(null);
  const [profileUserId, setProfileUserId] = useState("");
  const [personalAccount, setPersonalAccount] =
    useState<Partial<GroupAccountsPersonalAccount> | null>(null);
  const [groups, setGroups] = useState<GroupAccountSummary[]>([]);
  const [invitations, setInvitations] = useState<GroupInvitationResponse[]>([]);
  const [currentGroupId, setCurrentGroupId] = useState<number | null>(null);
  const [isProposalListExpanded, setIsProposalListExpanded] = useState(false);
  const [submittingInvitationId, setSubmittingInvitationId] = useState<
    number | null
  >(null);
  const [currentGroupDetail, setCurrentGroupDetail] =
    useState<GroupHomeResponse | null>(null);
  const groupImageInputRef = useRef<HTMLInputElement | null>(null);

  const requestedGroupId = parseGroupId(searchParams.get("groupId"));
  const hasAddGroupCard = groups.length > 0;
  const requestedView = searchParams.get("view");
  const isAddCardSelected = requestedView === "add" && hasAddGroupCard;
  const currentGroup = isAddCardSelected
    ? null
    : groups.find((group) => group.groupId === currentGroupId) ?? null;
  const currentGroupIndex = isAddCardSelected
    ? groups.length
    : currentGroup
      ? groups.findIndex((group) => group.groupId === currentGroup.groupId)
      : -1;
  const totalCardCount = groups.length + (hasAddGroupCard ? 1 : 0);
  const proposalItems: GroupHomeProposal[] =
    currentGroupDetail?.recentProposals ?? [];
  const sortedProposalItems = useMemo(() => {
    return [...proposalItems].sort((left, right) => {
      const leftTime = new Date(left.createdAt).getTime();
      const rightTime = new Date(right.createdAt).getTime();

      if (Number.isFinite(leftTime) && Number.isFinite(rightTime)) {
        return rightTime - leftTime;
      }

      return right.voteId - left.voteId;
    });
  }, [proposalItems]);
  const hiddenProposalCount = Math.max(sortedProposalItems.length - 3, 0);
  const visibleProposalItems = isProposalListExpanded
    ? sortedProposalItems
    : sortedProposalItems.slice(0, 3);
  const orderedMembers = useMemo(() => {
    const members = currentGroupDetail?.members ?? [];
    const leaderUserKey = currentGroupDetail?.leaderUserKey;

    if (members.length <= 1 || !leaderUserKey) {
      return members;
    }

    const leaderMembers = members.filter(
      (member) =>
        member.userKey === leaderUserKey || member.role === "LEADER",
    );
    const otherMembers = members.filter(
      (member) =>
        member.userKey !== leaderUserKey && member.role !== "LEADER",
    );

    return [...leaderMembers, ...otherMembers];
  }, [currentGroupDetail?.leaderUserKey, currentGroupDetail?.members]);
  const shouldUseHorizontalMemberScroll =
    (currentGroupDetail?.members.length ?? 0) >= 4;
  const formattedFundAmount = formatFundAmountInput(fundAmount);

  useEffect(() => {
    setIsProposalListExpanded(false);
  }, [currentGroup?.groupId, sortedProposalItems.length]);

  useEffect(() => {
    let isMounted = true;

    const loadGroups = async () => {
      try {
        setIsListLoading(true);
        setErrorMessage("");
        setIsInvitationLoading(true);
        setInvitationErrorMessage("");

        const profileResponse = await getMyProfile();
        const profile = profileResponse.data;
        const nextUserKey = profile.userKey;

        if (!nextUserKey) {
          throw new Error("금융 userKey가 없습니다.");
        }

        const [accountsResult, invitationsResult] = await Promise.allSettled([
          getGroupAccounts(nextUserKey),
          profile.userId
            ? getGroupInvitations(profile.userId)
            : Promise.resolve([] as GroupInvitationResponse[]),
        ]);
        if (!isMounted) {
          return;
        }

        setUserKey(nextUserKey);
        setProfileUserId(profile.userId || "");

        if (accountsResult.status === "fulfilled") {
          setPersonalAccount(accountsResult.value.personal ?? null);
          setGroups(accountsResult.value.groups ?? []);
        } else {
          console.error(accountsResult.reason);
          setErrorMessage("紐⑥엫 怨꾩쥖 ?뺣낫瑜?遺덈윭?ㅼ? 紐삵뻽?듬땲??");
          setPersonalAccount(null);
          setGroups([]);
        }

        if (!profile.userId) {
          setInvitations([]);
          setInvitationErrorMessage(
            "?ъ슜??ID瑜??뺤씤?????놁뼱 諛쏆? 珥덈?瑜?遺덈윭?ㅼ? 紐삵뻽?듬땲??",
          );
        } else if (invitationsResult.status === "fulfilled") {
          setInvitations(invitationsResult.value ?? []);
        } else {
          console.error(invitationsResult.reason);
          setInvitations([]);
          setInvitationErrorMessage("諛쏆? 珥덈?瑜?遺덈윭?ㅼ? 紐삵뻽?듬땲??");
        }
      } catch (error) {
        if (!isMounted) {
          return;
        }

        console.error(error);
        setErrorMessage("모임 계좌 정보를 불러오지 못했습니다.");
        setPersonalAccount(null);
        setGroups([]);
        setInvitations([]);
        setInvitationErrorMessage("");
      } finally {
        if (isMounted) {
          setIsListLoading(false);
          setIsInvitationLoading(false);
        }
      }
    };

    void loadGroups();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (groups.length === 0) {
      setCurrentGroupId(null);
      setCurrentGroupDetail(null);
      return;
    }

    if (isAddCardSelected) {
      return;
    }

    if (
      requestedGroupId &&
      groups.some((group) => group.groupId === requestedGroupId)
    ) {
      if (currentGroupId !== requestedGroupId) {
        setCurrentGroupId(requestedGroupId);
      }
      return;
    }

    if (currentGroupId && groups.some((group) => group.groupId === currentGroupId)) {
      if (requestedGroupId !== currentGroupId || requestedView) {
        setSearchParams({ groupId: String(currentGroupId) }, { replace: true });
      }
      return;
    }

    const fallbackGroupId = groups[0].groupId;
    if (currentGroupId !== fallbackGroupId) {
      setCurrentGroupId(fallbackGroupId);
    }

    if (requestedGroupId !== fallbackGroupId || requestedView) {
      setSearchParams({ groupId: String(fallbackGroupId) }, { replace: true });
    }
  }, [
    currentGroupId,
    groups,
    isAddCardSelected,
    requestedGroupId,
    requestedView,
    setSearchParams,
  ]);

  useEffect(() => {
    if (isAddCardSelected || !currentGroupId || !userKey) {
      setCurrentGroupDetail(null);
      setIsDetailLoading(false);
      return;
    }

    let isMounted = true;

    const loadGroupDetail = async () => {
      try {
        setIsDetailLoading(true);
        const detail = await getGroupHome(currentGroupId, userKey);

        if (isMounted) {
          setCurrentGroupDetail(detail);
        }
      } catch (error) {
        if (!isMounted) {
          return;
        }

        console.error(error);
        setErrorMessage("선택한 모임 상세 정보를 불러오지 못했습니다.");
        setCurrentGroupDetail(null);
      } finally {
        if (isMounted) {
          setIsDetailLoading(false);
        }
      }
    };

    void loadGroupDetail();

    return () => {
      isMounted = false;
    };
  }, [currentGroupId, isAddCardSelected, userKey]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 8);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    if (!inviteModalOpen) {
      setInviteSearchQuery("");
      setInviteCandidates([]);
      setSentInvites([]);
      return;
    }

    let isMounted = true;
    const timeoutId = window.setTimeout(() => {
      void (async () => {
        try {
          const candidates = await getGroupInviteCandidates(
            inviteSearchQuery.trim() || undefined,
          );

          if (!isMounted) {
            return;
          }

          setInviteCandidates(
            candidates.map((candidate) => ({
              id: candidate.userId,
              name: candidate.name || candidate.userId,
              handle: candidate.handle || `@${candidate.userId}`,
              avatarUrl: candidate.avatarUrl,
            })),
          );

          if (
            currentGroup &&
            userKey &&
            currentGroup.leaderUserKey === userKey
          ) {
            const pendingInvitations = await getPendingSentGroupInvitations(
              currentGroup.groupId,
              userKey,
            );

            if (!isMounted) {
              return;
            }

            setSentInvites(
              pendingInvitations.map((invitation) => ({
                invitationId: invitation.id,
                id: invitation.inviteeUserId,
                name: invitation.inviteeName || invitation.inviteeUserId,
                handle:
                  invitation.inviteeHandle || `@${invitation.inviteeUserId}`,
                avatarUrl: invitation.inviteeAvatarUrl,
              })),
            );
            setInvitedIds(
              pendingInvitations.map((invitation) => invitation.inviteeUserId),
            );
          } else {
            setSentInvites([]);
            setInvitedIds([]);
          }
        } catch (error) {
          if (!isMounted) {
            return;
          }

          console.error(error);
          setInviteCandidates([]);
          setSentInvites([]);
          setInvitedIds([]);
        }
      })();
    }, 300);

    return () => {
      isMounted = false;
      window.clearTimeout(timeoutId);
    };
  }, [currentGroup, inviteModalOpen, inviteSearchQuery, userKey]);

  const changeGroup = (groupId: number) => {
    setCurrentGroupId(groupId);
    setSearchParams({ groupId: String(groupId) }, { replace: true });
  };

  const selectAddGroupCard = () => {
    if (!hasAddGroupCard) {
      return;
    }

    setInviteModalOpen(false);
    setFundModalOpen(false);
    setCurrentGroupDetail(null);
    setSearchParams({ view: "add" }, { replace: true });
  };

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    setTouchStartX(event.targetTouches[0]?.clientX ?? null);
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    if (touchStartX === null || currentGroupIndex < 0) {
      return;
    }

    const distance = touchStartX - (event.changedTouches[0]?.clientX ?? 0);
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (isLeftSwipe && currentGroupIndex < totalCardCount - 1) {
      if (currentGroupIndex === groups.length - 1 && hasAddGroupCard) {
        selectAddGroupCard();
      } else {
        const nextGroup = groups[currentGroupIndex + 1];
        if (nextGroup) {
          changeGroup(nextGroup.groupId);
        }
      }
    }

    if (isRightSwipe && currentGroupIndex > 0) {
      const previousGroup = groups[currentGroupIndex - 1];
      if (previousGroup) {
        changeGroup(previousGroup.groupId);
      }
    }

    setTouchStartX(null);
  };

  const handleInvitationAction = async (
    invitationId: number,
    action: "accept" | "reject",
  ) => {
    if (!userKey || !profileUserId || submittingInvitationId !== null) {
      return;
    }

    try {
      setSubmittingInvitationId(invitationId);
      setErrorMessage("");
      setInvitationErrorMessage("");
      setSuccessMessage("");

      if (action === "accept") {
        await acceptGroupInvitation(invitationId, { userKey });
      } else {
        await rejectGroupInvitation(invitationId, { userKey });
      }

      const [accountsResult, invitationsResult] = await Promise.allSettled([
        getGroupAccounts(userKey),
        getGroupInvitations(profileUserId),
      ]);

      if (accountsResult.status === "fulfilled") {
        setPersonalAccount(accountsResult.value.personal ?? null);
        setGroups(accountsResult.value.groups ?? []);
      }

      if (invitationsResult.status === "fulfilled") {
        setInvitations(invitationsResult.value ?? []);
      }

      setSuccessMessage(
        action === "accept"
          ? "받은 초대를 수락했습니다."
          : "받은 초대를 거절했습니다.",
      );
    } catch (error) {
      console.error(error);
      setInvitationErrorMessage("초대 처리 중 오류가 발생했습니다.");
    } finally {
      setSubmittingInvitationId(null);
    }
  };

  const toggleInvite = async (friendId: string) => {
    if (!currentGroup || !userKey || isInviting) {
      return;
    }

    if (invitedIds.includes(friendId)) {
      return;
    }

    try {
      setIsInviting(true);
      setErrorMessage("");
      setSuccessMessage("");

      await inviteGroupMember(currentGroup.groupId, {
        leaderUserKey: userKey,
        inviteeUserId: friendId,
      });

      setInvitedIds((prev) => [...prev, friendId]);
      const pendingInvitations = await getPendingSentGroupInvitations(
        currentGroup.groupId,
        userKey,
      );
      setSentInvites(
        pendingInvitations.map((invitation) => ({
          invitationId: invitation.id,
          id: invitation.inviteeUserId,
          name: invitation.inviteeName || invitation.inviteeUserId,
          handle: invitation.inviteeHandle || `@${invitation.inviteeUserId}`,
          avatarUrl: invitation.inviteeAvatarUrl,
        })),
      );
      setSuccessMessage("초대를 보냈습니다.");
    } catch (error: unknown) {
      console.error(error);

      const message =
        typeof error === "object" &&
        error !== null &&
        "response" in error &&
        typeof (error as { response?: unknown }).response === "object" &&
        (error as { response?: { data?: { message?: string } } }).response?.data
          ?.message
          ? (error as { response: { data: { message: string } } }).response.data
              .message
          : "초대 요청에 실패했습니다. 잠시 후 다시 시도해주세요.";

      setErrorMessage(message);
    } finally {
      setIsInviting(false);
    }
  };

  const handleCancelInvite = async (invitationId: number) => {
    if (!currentGroup || !userKey || isInviting) {
      return;
    }

    try {
      setIsInviting(true);
      setErrorMessage("");
      setSuccessMessage("");

      await cancelGroupInvitation(invitationId, { leaderUserKey: userKey });

      const pendingInvitations = await getPendingSentGroupInvitations(
        currentGroup.groupId,
        userKey,
      );

      setSentInvites(
        pendingInvitations.map((invitation) => ({
          invitationId: invitation.id,
          id: invitation.inviteeUserId,
          name: invitation.inviteeName || invitation.inviteeUserId,
          handle: invitation.inviteeHandle || `@${invitation.inviteeUserId}`,
          avatarUrl: invitation.inviteeAvatarUrl,
        })),
      );
      setInvitedIds(
        pendingInvitations.map((invitation) => invitation.inviteeUserId),
      );
      setSuccessMessage("보낸 초대를 취소했습니다.");
    } catch (error: unknown) {
      console.error(error);

      const message =
        typeof error === "object" &&
        error !== null &&
        "response" in error &&
        typeof (error as { response?: unknown }).response === "object" &&
        (error as { response?: { data?: { message?: string } } }).response?.data
          ?.message
          ? (error as { response: { data: { message: string } } }).response.data
              .message
          : "초대 취소 중 오류가 발생했습니다.";

      setErrorMessage(message);
    } finally {
      setIsInviting(false);
    }
  };

  const closeFundModal = () => {
    if (isFunding) {
      return;
    }
    setFundModalOpen(false);
    setFundAmount("");
  };

  const refreshGroupData = async (
    nextUserKey: string,
    targetGroupId: number | null,
  ) => {
    const accounts = await getGroupAccounts(nextUserKey);
    setPersonalAccount(accounts.personal ?? null);
    setGroups(accounts.groups ?? []);

    if (targetGroupId) {
      const detail = await getGroupHome(targetGroupId, nextUserKey);
      setCurrentGroupDetail(detail);
    }
  };

  const handleFundSubmit = async () => {
    if (!currentGroup || !userKey || isFunding) {
      return;
    }

    const amount = Number(fundAmount.trim());
    if (!Number.isFinite(amount) || amount <= 0) {
      setErrorMessage("충전 금액을 올바르게 입력해주세요.");
      return;
    }

    try {
      setIsFunding(true);
      setErrorMessage("");
      setSuccessMessage("");

      const response: GroupFundResponse = await fundGroupAccount(
        currentGroup.groupId,
        {
          userKey,
          amount,
        },
      );

      await refreshGroupData(userKey, response.groupId);
      setFundModalOpen(false);
      setFundAmount("");
      setSuccessMessage("모임 예치금 충전이 완료되었습니다.");
    } catch (error) {
      console.error(error);
      setErrorMessage("그룹 충전에 실패했습니다. 잠시 후 다시 시도해주세요.");
    } finally {
      setIsFunding(false);
    }
  };

  const handleGroupImageChange = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (!file || !currentGroup || !userKey || isUpdatingImage) {
      event.target.value = "";
      return;
    }

    if (!file.type.startsWith("image/")) {
      setErrorMessage("Please select an image file.");
      event.target.value = "";
      return;
    }

    try {
      setIsUpdatingImage(true);
      setErrorMessage("");
      setSuccessMessage("");

      const presigned = await getGroupImagePresignedUrl(file.name, file.type);
      const uploadResponse = await fetch(presigned.presignedPutUrl, {
        method: "PUT",
        headers: {
          "Content-Type": file.type,
        },
        body: file,
      });

      if (!uploadResponse.ok) {
        throw new Error("Failed to upload group image.");
      }

      await updateGroupImage(currentGroup.groupId, {
        leaderUserKey: userKey,
        imageKey: presigned.s3Key,
      });

      await refreshGroupData(userKey, currentGroup.groupId);
      setSuccessMessage("모임 이미지가 변경되었습니다.");
    } catch (error) {
      console.error(error);
      setErrorMessage("Failed to update the group image.");
    } finally {
      setIsUpdatingImage(false);
      event.target.value = "";
    }
  };

  return (
    <div className="min-h-[calc(100dvh-8rem)] bg-white/80 pb-1">
      <div
        className={cn(
          "transition-[filter,opacity,transform] duration-200",
          inviteModalOpen &&
            "pointer-events-none scale-[0.995] blur-[4px] brightness-[0.88]",
        )}
      >
        <Header
          title="모임 투자"
          showBackButton={false}
          backgroundClass={
            isScrolled
              ? "bg-white/75 backdrop-blur-md supports-[backdrop-filter]:bg-white/65"
              : "bg-white"
          }
          borderColor={isScrolled ? "border-gray-200/70" : "border-gray-100"}
          rightContent={
            <button
              type="button"
              onClick={() => navigate("/group-account/list")}
              className="flex h-10 w-10 items-center justify-center text-[#2C3143] active:opacity-60"
              aria-label="모임 관리"
            >
              <span
                className="h-5 w-5 bg-current"
                style={getIconStyle("/icons/header/setting.svg")}
              />
            </button>
          }
        />

        <main className="px-4 pb-6 pt-[72px]">
          {errorMessage ? (
            <div className="mb-4 rounded-[20px] border border-[#F2D4D4] bg-[#FFF7F7] px-4 py-3 text-[13px] font-medium text-[#C15D5D]">
              {errorMessage}
            </div>
          ) : null}
          {successMessage ? (
            <div className="mb-4 rounded-[20px] border border-[#D6ECD6] bg-[#F5FFF5] px-4 py-3 text-[13px] font-medium text-[#4B8F55]">
              {successMessage}
            </div>
          ) : null}

          {isListLoading ? (
            <section className="rounded-[26px] border border-[#ECECF1] bg-white px-6 py-8 text-center shadow-[0_10px_30px_rgba(31,34,53,0.04)]">
              <p className="text-[15px] font-medium text-[#8B90A0]">
                모임 계좌를 불러오는 중입니다.
              </p>
            </section>
          ) : null}

          {!isListLoading && !currentGroup && !isAddCardSelected ? (
            <section className="rounded-[26px] border border-[#ECECF1] bg-white px-6 py-8 text-center shadow-[0_10px_30px_rgba(31,34,53,0.04)]">
              <h2 className="text-[20px] font-bold tracking-[-0.03em] text-[#20253A]">
                참여 중인 모임이 없습니다
              </h2>
              <p className="mt-2 text-[14px] font-medium text-[#8B90A0]">
                모임을 새로 만들거나 초대를 수락하면 이 화면에 표시됩니다.
              </p>
              <Button
                type="button"
                width="fit"
                onClick={() => navigate("/group-account/create")}
                className="mx-auto mt-6 h-[46px] rounded-full px-6 text-[15px] shadow-[0_12px_24px_rgba(123,120,223,0.24)]"
              >
                새 모임 만들기
              </Button>
            </section>
          ) : null}

          {currentGroup || isAddCardSelected ? (
            <>
              <section
                className="overflow-hidden rounded-[26px]"
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
              >
                {isAddCardSelected ? (
                  <button
                    type="button"
                    onClick={() => navigate("/group-account/create")}
                    className={cn(
                      GROUP_CARD_FRAME_CLASS_NAME,
                      "border border-[#DBE0F1] bg-[linear-gradient(135deg,#F8F4FF_0%,#F5F8FF_52%,#EFF9FF_100%)] text-left shadow-[0_18px_36px_rgba(95,108,200,0.12)] transition-transform duration-200 active:scale-[0.985]",
                    )}
                  >
                    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(143,136,241,0.18),transparent_34%),radial-gradient(circle_at_bottom_left,rgba(111,189,157,0.16),transparent_32%)]" />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute right-4 top-4 h-20 w-20 rounded-full bg-[#8F88F1]/12 blur-2xl"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute right-6 top-5 flex h-[74px] w-[74px] items-center justify-center rounded-[26px] border border-white/65 bg-white/45 shadow-[0_18px_30px_rgba(124,120,232,0.16)] backdrop-blur-md"
                    >
                      <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-[linear-gradient(135deg,#8F88F1_0%,#6FC7B5_100%)] shadow-[0_10px_20px_rgba(111,189,157,0.24)]">
                        <span className="absolute h-5 w-[2.5px] rounded-full bg-white" />
                        <span className="absolute h-[2.5px] w-5 rounded-full bg-white" />
                      </div>
                    </div>
                    <div className={cn(GROUP_CARD_CONTENT_CLASS_NAME, "justify-between")}>
                      <div>
                        <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-[#8F88F1]">
                          Create Group
                        </p>
                        <h2 className="mt-2 text-[24px] font-bold tracking-[-0.04em] text-[#20253A]">
                          모임 추가
                        </h2>
                        <p className="mt-3 text-[13px] font-medium leading-6 text-[#70778A]">
                          새로운 목표로 모임을 만들고
                        </p>
                        <p className="mt-1 text-[13px] font-medium leading-6 text-[#70778A]">
                          함께 투자할 멤버를 초대해보세요.
                        </p>
                        <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#CFC8FF] bg-white/75 px-4 py-2 text-[13px] font-semibold text-[#5A58AF] shadow-[0_10px_22px_rgba(124,120,232,0.12)] backdrop-blur-sm">
                          <span className="relative block h-4 w-4">
                            <span className="absolute left-1/2 top-0 h-full w-[2px] -translate-x-1/2 rounded-full bg-current" />
                            <span className="absolute left-0 top-1/2 h-[2px] w-full -translate-y-1/2 rounded-full bg-current" />
                          </span>
                          {"\uC0C8 \uBAA8\uC784 \uB9CC\uB4E4\uAE30"}
                        </div>
                      </div>
                    </div>
                  </button>
                ) : currentGroup ? (
                  <div
                    className={cn(
                      GROUP_CARD_FRAME_CLASS_NAME,
                      "bg-[linear-gradient(135deg,#4B4E78_0%,#5F6CC8_52%,#8F88F1_100%)] text-white shadow-[0_18px_36px_rgba(95,108,200,0.22)]",
                    )}
                  >
                  {currentGroupDetail?.groupImageUrl ? (
                    <img
                      src={currentGroupDetail.groupImageUrl}
                      alt={currentGroup.groupName}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  ) : null}
                  <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(75,78,120,0.86)_0%,rgba(95,108,200,0.72)_52%,rgba(143,136,241,0.72)_100%)]" />
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.24),transparent_38%),radial-gradient(circle_at_bottom_left,rgba(255,255,255,0.16),transparent_32%)]" />
                    <div className={cn(GROUP_CARD_CONTENT_CLASS_NAME, "justify-start")}>
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0 flex-1 pt-1">
                          <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-white/70">
                            모임 계좌
                          </p>
                          <h2 className="mt-4 truncate text-[24px] font-bold tracking-[-0.04em] text-white">
                            {currentGroup.groupName}
                          </h2>
                          <p className="mt-4 text-[12px] font-medium text-white/65">
                            {formatAccountNumber(currentGroup.stockAccountNumber)}
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-col items-end gap-2 text-right">
                          {currentGroup.status === "DISSOLVING" ? (
                            <span className="rounded-full border border-[#FFB3B8] bg-[#FFE3E6] px-3 py-1 text-[12px] font-semibold text-[#D33C4E]">
                              {"\uD574\uC0B0 \uD22C\uD45C\uC911"}
                            </span>
                          ) : (
                            <span className="rounded-full border border-white/50 bg-black/10 px-3 py-1 text-[12px] font-semibold text-white/90">
                              {currentGroup.leaderUserKey === userKey
                                ? "\uBC29\uC7A5"
                                : "\uBA64\uBC84"}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : null}
              </section>

              {currentGroup ? (
                <input
                  ref={groupImageInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleGroupImageChange}
                />
              ) : null}

              <div className="mt-4 flex justify-center gap-2">
                {groups.map((group, index) => (
                  <button
                    key={group.groupId}
                    type="button"
                    onClick={() => changeGroup(group.groupId)}
                    className={`transition-all duration-300 ${
                      index === currentGroupIndex
                        ? "h-2 w-6 rounded-full bg-secondary"
                        : "h-2 w-2 rounded-full bg-[#D1D5E0] hover:bg-[#B4B9CC]"
                    }`}
                    aria-label={`${group.groupName} 선택`}
                  />
                ))}
                {hasAddGroupCard ? (
                  <button
                    type="button"
                    onClick={selectAddGroupCard}
                    className={`transition-all duration-300 ${
                      isAddCardSelected
                        ? "h-2 w-6 rounded-full bg-secondary"
                        : "h-2 w-2 rounded-full bg-[#D1D5E0] hover:bg-[#B4B9CC]"
                    }`}
                    aria-label="모임 추가 선택"
                  />
                ) : null}
              </div>

              {isAddCardSelected ? (
                <section className="mt-6 space-y-4">
                  <div className="flex items-center gap-2">
                    <h2 className="text-[20px] font-bold tracking-[-0.03em] text-[#20253A]">
                      받은 초대
                    </h2>
                    <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-[#E8EBF3] px-2 text-[12px] font-bold text-[#6A7083]">
                      {invitations.length}
                    </span>
                  </div>

                  {isInvitationLoading ? (
                    <div className="rounded-[24px] border border-[#E6E8EE] bg-white px-5 py-6 text-center text-[14px] font-medium text-[#8B90A0] shadow-[0_2px_10px_rgba(31,36,53,0.04)]">
                      받은 초대 목록을 불러오는 중입니다.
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
                      받은 초대가 없습니다.
                    </div>
                  )}
                </section>
              ) : currentGroup ? (
                <>
                  <section className="mt-6 rounded-[28px] border border-[#ECECF1] bg-white px-6 py-5 shadow-[0_10px_30px_rgba(31,34,53,0.04)]">
                <p className="text-[14px] font-semibold text-[#9AA1B4]">
                  모임 예수금
                </p>

                <div className="mt-3 flex items-end justify-between gap-3">
                  <p className="text-[26px] font-extrabold tracking-[-0.04em] text-[#171C31]">
                    ₩{formatKRW(currentGroup.cashBalance)}
                  </p>
                  <p className="text-[16px] font-bold text-secondary">
                    {currentGroupDetail?.memberCount ?? 0}명 참여
                  </p>
                </div>

                <div className="mt-5 space-y-3 rounded-[22px] bg-[#F7F8FB] px-4 py-4">
                  <div className="flex items-center justify-between gap-3 text-[13px]">
                    <span className="font-medium text-[#9AA1B4]">개설일</span>
                    <span className="font-semibold text-[#40465A]">
                      {formatDate(currentGroup.createdAt)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 text-[13px]">
                    <span className="font-medium text-[#9AA1B4]">
                      대표 개인계좌
                    </span>
                    <span className="font-semibold text-[#40465A]">
                      {personalAccount?.accountNo ?? "-"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 text-[13px]">
                    <span className="font-medium text-[#9AA1B4]">내 역할</span>
                    <span className="font-semibold text-[#40465A]">
                      {getGroupRoleLabel(
                        currentGroup.leaderUserKey === userKey
                          ? "LEADER"
                          : "MEMBER",
                      )}
                    </span>
                  </div>
                </div>
              </section>

              <section className="mt-5 flex justify-end gap-2">
                <Link
                  to={`/portfolio/group?groupId=${currentGroup.groupId}`}
                  className="flex h-7 items-center gap-1 rounded-full bg-[#F3F1FF] px-3 text-xs font-medium text-primary"
                >
                  <img
                    src={portfolioIcon}
                    alt=""
                    aria-hidden="true"
                    className="h-3.5 w-3.5"
                    style={{
                      filter:
                        "invert(37%) sepia(71%) saturate(1.5) hue-rotate(229deg)",
                    }}
                  />
                  포트폴리오
                </Link>

                <Link
                  to="/transfer/history"
                  className="hidden h-7 items-center gap-1 rounded-full bg-[#F4FAEA] px-3 text-xs font-medium text-secondary"
                >
                  <img
                    src={sendIcon}
                    alt=""
                    aria-hidden="true"
                    className="h-3.5 w-3.5 object-contain"
                  />
                  이체 내역
                </Link>
              </section>

              <section className="mt-9">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <h2 className="text-[18px] font-bold tracking-[-0.03em] text-[#20253A]">
                      함께하는 멤버
                    </h2>
                    <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[#E8EBF3] px-1.5 text-[12px] font-bold text-[#6A7083]">
                      {currentGroupDetail?.memberCount ?? 0}
                    </span>
                  </div>

                  {currentGroup?.leaderUserKey === userKey &&
                    !currentGroupDetail?.hasVoteHistory && (
                    <button
                      type="button"
                      onClick={() => setInviteModalOpen(true)}
                      className="text-[15px] font-bold text-primary active:opacity-70"
                    >
                      초대하기 +
                    </button>
                  )}
                </div>

                {isDetailLoading ? (
                  <div className="rounded-[24px] border border-[#ECECF1] bg-white px-5 py-6 text-center text-[14px] font-medium text-[#8B90A0]">
                    멤버 정보를 불러오는 중입니다.
                  </div>
                ) : orderedMembers.length ? (
                  <div
                    className={cn(
                      shouldUseHorizontalMemberScroll
                        ? "-mx-1 flex gap-4 overflow-x-auto px-1 pb-2 no-scrollbar"
                        : "grid grid-cols-3 gap-4 sm:grid-cols-4",
                      )}
                  >
                    {orderedMembers.map((member) => {
                      const isLeader = member.role === "LEADER";

                      return (
                        <Link
                          key={member.userKey}
                          to={`/profile/user?appUserId=${member.appUserId}`}
                          className={cn(
                            "flex min-w-0 flex-col items-center",
                            shouldUseHorizontalMemberScroll &&
                              "w-[92px] shrink-0",
                          )}
                          aria-label={`${member.name} 프로필 보기`}
                        >
                          <div className="relative">
                            <div
                              className={cn(
                                "flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-[#EEF1FF] text-[16px] font-bold text-primary",
                                isLeader &&
                                  "ring-[3px] ring-primary/80 ring-offset-2 ring-offset-white",
                              )}
                            >
                              {member.avatarUrl ? (
                                <img
                                  src={member.avatarUrl}
                                  alt={member.name}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                getInitials(member.name)
                              )}
                            </div>
                            {isLeader ? (
                              <span className="absolute -bottom-2 left-1/2 z-10 flex -translate-x-1/2 items-center whitespace-nowrap rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold leading-none text-white shadow-[0_6px_14px_rgba(143,136,241,0.28)]">
                                방장
                              </span>
                            ) : null}
                          </div>
                          <span className="mt-3 truncate text-sm font-semibold text-[#53596D]">
                            {member.displayName ?? member.name}
                          </span>
                          <span className="mt-1 truncate text-[12px] font-medium text-[#A0A6B6]">
                            {member.name}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                ) : (
                  <div className="rounded-[24px] border border-dashed border-[#D8DCE8] bg-[#FAFBFD] px-5 py-6 text-center text-[14px] font-medium text-[#8B90A0]">
                    표시할 멤버 정보가 없습니다.
                  </div>
                )}
              </section>

              <section className="mt-10">
                <div className="mb-5 flex items-center gap-5">
                  <button
                    type="button"
                    className="text-[18px] font-bold tracking-[-0.03em] text-[#171C31]"
                  >
                    투자 제안
                  </button>
                </div>

                {isDetailLoading ? (
                  <div className="rounded-[24px] border border-[#ECECF1] bg-white px-5 py-6 text-center text-[14px] font-medium text-[#8B90A0]">
                    최근 투자 제안을 불러오는 중입니다.
                  </div>
                ) : sortedProposalItems.length ? (
                  <div className="space-y-4">
                    {visibleProposalItems.map((item) => (
                      <Link
                        key={item.voteId}
                        to={`/group-account/vote-progress?voteId=${item.voteId}&groupId=${currentGroup.groupId}`}
                        className="flex items-center gap-4 rounded-[26px] border border-[#EBECF1] bg-white px-4 py-4 shadow-[0_8px_24px_rgba(31,34,53,0.03)]"
                      >
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#EEF1FF] text-[18px] font-semibold text-primary">
                          {item.stockName.charAt(0)}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[15px] font-bold text-[#3A4053]">
                            {item.stockName} · ₩{formatKRW(item.amount)}
                          </p>
                          <p className="mt-1 text-[12px] font-semibold text-[#B1B6C6]">
                            {item.title}
                          </p>
                          <p className="mt-1 text-[12px] font-medium text-[#9AA1B4]">
                            찬성 {item.agreedCount}명 · 대기 {item.pendingCount}명 · {formatDateTime(item.createdAt)}
                          </p>
                        </div>

                        <span
                          className={`shrink-0 rounded-full px-3 py-1.5 text-[13px] font-bold ${getProposalStatusClassName(item.status)}`}
                        >
                          {getProposalStatusLabel(item.status)}
                        </span>
                      </Link>
                    ))}
                    {hiddenProposalCount > 0 ? (
                      <button
                        type="button"
                        onClick={() =>
                          setIsProposalListExpanded((current) => !current)
                        }
                        className="flex w-full items-center justify-center rounded-[20px] border border-[#E1E5F0] bg-[#F8FAFD] px-4 py-3 text-[14px] font-semibold text-[#5C6378] transition-colors active:bg-[#EEF2F8]"
                      >
                        {isProposalListExpanded
                          ? "\uC811\uAE30"
                          : `\uB354\uBCF4\uAE30 (${hiddenProposalCount})`}
                      </button>
                    ) : null}
                  </div>
                ) : (
                  <div className="rounded-[24px] border border-dashed border-[#D8DCE8] bg-[#FAFBFD] px-5 py-6 text-center text-[14px] font-medium text-[#8B90A0]">
                    아직 등록된 투자 제안이 없습니다.
                  </div>
                )}
              </section>

              <section className="flex gap-3 pb-2 pt-12">
                <Button
                  type="button"
                  width="fit"
                  onClick={() => setFundModalOpen(true)}
                  className="h-[46px] flex-1 rounded-full bg-secondary px-0 text-[14px] text-white shadow-[0_16px_28px_rgba(123,198,112,0.28)]"
                >
                  그룹 충전
                </Button>
                <Button
                  type="button"
                  width="fit"
                  onClick={() =>
                    navigate(
                      `/group-account/vote?groupId=${currentGroup.groupId}`,
                    )
                  }
                  className="h-[46px] flex-1 rounded-full bg-primary px-0 text-[14px] text-white shadow-[0_16px_28px_rgba(143,136,241,0.36)]"
                >
                  <img
                    src={investSuggestIcon}
                    alt=""
                    className="mr-2 h-[15px] w-[15px] shrink-0"
                    aria-hidden="true"
                  />
                  투자 제안하기
                </Button>
              </section>
              <section className="pt-3">
                <Button
                  type="button"
                  width="full"
                  variant="secondary"
                  onClick={() =>
                    navigate(
                      `/group-account/dissolution-vote?groupId=${currentGroup.groupId}`,
                    )
                  }
                  className="h-[46px] rounded-full"
                >
                  {currentGroup.status === "DISSOLVING"
                    ? "해산 투표 보기"
                    : currentGroup.leaderUserKey === userKey
                      ? "그룹 해산 제안"
                      : "그룹 해산 투표"}
                </Button>
                  </section>
                </>
              ) : null}
            </>
          ) : null}
        </main>
      </div>

      <InviteMembersModal
        open={inviteModalOpen}
        friends={inviteCandidates}
        sentInvites={sentInvites}
        invitedIds={invitedIds}
        memberIds={
          currentGroupDetail?.members.map((member) => member.userId) ?? []
        }
        onToggleInvite={(friendId) => {
          void toggleInvite(friendId);
        }}
        onCancelInvite={(invitationId) => {
          void handleCancelInvite(invitationId);
        }}
        onSearchChange={setInviteSearchQuery}
        onClose={() => {
          if (isInviting) {
            return;
          }

          setInviteModalOpen(false);
        }}
      />
      {fundModalOpen ? (
        <div className="fixed inset-0 z-[110] flex items-end justify-center bg-black/35 px-4 pb-24 pt-20 sm:items-center sm:pb-6">
          <div className="w-full max-w-[420px] rounded-[28px] bg-white px-6 py-6 shadow-[0_24px_48px_rgba(22,26,38,0.24)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-[20px] font-bold tracking-[-0.03em] text-[#20253A]">
                  그룹 충전
                </h2>
                <p className="mt-2 text-[14px] font-medium text-[#8B90A0]">
                  {currentGroup?.groupName ?? "그룹"} 계좌로 충전할 금액을
                  입력하세요.
                </p>
              </div>
              <button
                type="button"
                onClick={closeFundModal}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F3F4F7] text-[#8B90A0] disabled:opacity-40"
                disabled={isFunding}
                aria-label="닫기"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="mt-5 rounded-[20px] bg-[#F7F8FB] px-4 py-4">
              <p className="text-[12px] font-medium text-[#9AA1B4]">
                현재 그룹 잔액
              </p>
              <p className="mt-2 text-[22px] font-extrabold tracking-[-0.03em] text-[#171C31]">
                {formatKRW(currentGroup?.cashBalance ?? 0)}
              </p>
            </div>

            <label className="mt-5 block">
              <span className="text-[13px] font-semibold text-[#53596D]">
                충전 금액
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={formattedFundAmount}
                onChange={(event) =>
                  setFundAmount(normalizeFundAmountInput(event.target.value))
                }
                placeholder="예: 100000"
                className="mt-2 h-[52px] w-full rounded-[18px] border border-[#E3E7F0] px-4 text-[16px] font-semibold text-[#171C31] outline-none transition focus:border-secondary"
                disabled={isFunding}
              />
            </label>

            <div className="mt-6 flex gap-3">
              <Button
                type="button"
                width="full"
                variant="secondary"
                onClick={closeFundModal}
                className="h-[48px] rounded-full"
                disabled={isFunding}
              >
                취소
              </Button>
              <Button
                type="button"
                width="full"
                onClick={() => void handleFundSubmit()}
                variant="primary"
                className="h-[48px] rounded-full"
                disabled={isFunding || !fundAmount.trim()}
              >
                {isFunding ? "충전 중..." : "충전하기"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default GroupAccountHomePage;
