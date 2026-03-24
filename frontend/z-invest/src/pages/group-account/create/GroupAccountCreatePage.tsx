import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useNavigate } from "react-router-dom";
import calenderIcon from "@/shared/assets/icons/calender.svg";
import imageUploadIcon from "@/shared/assets/icons/iamage_upload.svg";
import xIcon from "@/shared/assets/icons/X.svg";
import { InviteMembersModal } from "@/pages/group-account/shared/InviteMembersModal";
import type { InviteFriendItem } from "@/pages/group-account/shared/groupAccountTypes";
import {
  createGroup,
  getGroupImagePresignedUrl,
  getGroupInviteCandidates,
} from "@/shared/api/group_account";
import { getMyProfile } from "@/shared/api/profile";
import { cn } from "@/shared/lib/utils/cn";
import { Header } from "@/widgets/header/Header";

type CategoryKey = "travel" | "car" | "home" | "gift" | "other";

interface CategoryOption {
  key: CategoryKey;
  label: string;
  icon: string;
}

const categoryOptions: CategoryOption[] = [
  { key: "travel", label: "여행", icon: "✈" },
  { key: "car", label: "자동차", icon: "🚗" },
  { key: "home", label: "주거", icon: "🏠" },
  { key: "gift", label: "선물", icon: "🎁" },
  { key: "other", label: "기타", icon: "✨" },
];

const today = new Date().toISOString().slice(0, 10);
const MAX_INVITE_COUNT = 5;
const selfInviteMember: InviteFriendItem = {
  id: "self",
  name: "나",
  handle: "@me",
  avatarUrl: null,
};

function FriendAvatar({
  friend,
  className,
}: {
  friend: InviteFriendItem;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#F3F4F6] text-[#A3ABBC]",
        className,
      )}
    >
      {friend.avatarUrl ? (
        <img
          src={friend.avatarUrl}
          alt={friend.name}
          className="h-full w-full object-cover"
        />
      ) : (
        <span className="material-symbols-outlined text-[22px]">person</span>
      )}
    </div>
  );
}

function formatKRW(value: number) {
  return new Intl.NumberFormat("ko-KR").format(Math.max(0, Math.round(value)));
}

function mapInviteCandidates(candidates: {
  userId: string;
  name: string;
  handle: string;
  avatarUrl: string | null;
}[]): InviteFriendItem[] {
  return candidates.map((candidate) => ({
    id: candidate.userId,
    name: candidate.name,
    handle: candidate.handle,
    avatarUrl: candidate.avatarUrl,
  }));
}

const GroupAccountCreatePage = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const copiedTimeoutRef = useRef<number | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [availableInviteFriends, setAvailableInviteFriends] = useState<
    InviteFriendItem[]
  >([]);
  const [selectedInviteFriends, setSelectedInviteFriends] = useState<
    Record<string, InviteFriendItem>
  >({});
  const [groupName, setGroupName] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryKey>("travel");
  const [targetAmount, setTargetAmount] = useState(100_000);
  const [memberContribution, setMemberContribution] = useState(10_000);
  const [endDate, setEndDate] = useState("");
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteSearchQuery, setInviteSearchQuery] = useState("");
  const [invitedIds, setInvitedIds] = useState<string[]>([]);
  const [isSelfInvited, setIsSelfInvited] = useState(false);
  const [copied, setCopied] = useState(false);
  const [userKey, setUserKey] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const invitedMembers = invitedIds
    .map((friendId) => selectedInviteFriends[friendId])
    .filter((friend): friend is InviteFriendItem => Boolean(friend));
  const displayedMembers = isSelfInvited ? [selfInviteMember] : invitedMembers;

  const isCreateEnabled =
    Boolean(coverPreview) &&
    groupName.trim().length > 0 &&
    Boolean(selectedCategory) &&
    targetAmount >= 100_000 &&
    memberContribution >= 10_000 &&
    Boolean(endDate) &&
    (invitedIds.length > 0 || isSelfInvited);

  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      try {
        const [profileResponse, inviteCandidates] = await Promise.all([
          getMyProfile(),
          getGroupInviteCandidates(),
        ]);
        if (isMounted) {
          const mappedCandidates = mapInviteCandidates(inviteCandidates);
          setUserKey(profileResponse.data.userKey ?? null);
          setAvailableInviteFriends(mappedCandidates);
          setSelectedInviteFriends((prev) => {
            const next = { ...prev };
            mappedCandidates.forEach((candidate) => {
              next[candidate.id] = candidate;
            });
            return next;
          });
        }
      } catch (error) {
        console.error(error);
      }
    };

    void loadProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!inviteModalOpen) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      void (async () => {
        try {
          const inviteCandidates = await getGroupInviteCandidates(
            inviteSearchQuery.trim() || undefined,
          );
          const mappedCandidates = mapInviteCandidates(inviteCandidates);
          setAvailableInviteFriends(mappedCandidates);
          setSelectedInviteFriends((prev) => {
            const next = { ...prev };
            mappedCandidates.forEach((candidate) => {
              next[candidate.id] = candidate;
            });
            return next;
          });
        } catch (error) {
          console.error(error);
        }
      })();
    }, 300);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [inviteModalOpen, inviteSearchQuery]);

  useEffect(() => {
    return () => {
      if (coverPreview) {
        URL.revokeObjectURL(coverPreview);
      }

      if (copiedTimeoutRef.current) {
        window.clearTimeout(copiedTimeoutRef.current);
      }
    };
  }, [coverPreview]);

  const handlePickCover = () => {
    fileInputRef.current?.click();
  };

  const handleCoverChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (coverPreview) {
      URL.revokeObjectURL(coverPreview);
    }

    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const toggleInvite = (friendId: string) => {
    setIsSelfInvited(false);
    const selectedFriend = availableInviteFriends.find(
      (friend) => friend.id === friendId,
    );
    if (selectedFriend) {
      setSelectedInviteFriends((prev) => ({
        ...prev,
        [selectedFriend.id]: selectedFriend,
      }));
    }
    setInvitedIds((prev) =>
      prev.includes(friendId)
        ? prev.filter((id) => id !== friendId)
        : prev.length >= MAX_INVITE_COUNT
          ? prev
          : [...prev, friendId],
    );
  };

  const handleRemoveInvite = (friendId: string) => {
    if (friendId === selfInviteMember.id) {
      setIsSelfInvited(false);
      return;
    }

    setInvitedIds((prev) => prev.filter((id) => id !== friendId));
  };

  const copyInviteLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);

      if (copiedTimeoutRef.current) {
        window.clearTimeout(copiedTimeoutRef.current);
      }

      setCopied(true);
      copiedTimeoutRef.current = window.setTimeout(() => {
        setCopied(false);
        copiedTimeoutRef.current = null;
      }, 1200);
    } catch {
      setCopied(false);
    }
  };

  const handleCreateGroup = async () => {
    if (!isCreateEnabled || !userKey || isSubmitting) {
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage("");

      let imageKey: string | null = null;
      if (coverFile) {
        const presigned = await getGroupImagePresignedUrl(
          coverFile.name,
          coverFile.type || "image/jpeg",
        );

        const uploadResponse = await fetch(presigned.presignedPutUrl, {
          method: "PUT",
          headers: {
            "Content-Type": coverFile.type || "image/jpeg",
          },
          body: coverFile,
        });

        if (!uploadResponse.ok) {
          throw new Error("그룹 이미지를 업로드하지 못했습니다.");
        }

        imageKey = presigned.s3Key;
      }

      const createdGroup = await createGroup({
        leaderUserKey: userKey,
        groupName: groupName.trim(),
        category: selectedCategory,
        targetAmount,
        memberContribution,
        endDate,
        imageKey,
        inviteeUserIds: invitedMembers
          .map((friend) => friend.handle.replace(/^@/, ""))
          .filter((userId) => userId && userId !== "me"),
      });

      navigate(`/group-account?groupId=${createdGroup.id}`);
    } catch (error) {
      console.error(error);
      setErrorMessage("모임을 생성하지 못했습니다.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <div
        className={cn(
          "min-h-screen transition-[filter,opacity,transform] duration-200",
          inviteModalOpen &&
            "pointer-events-none scale-[0.995] blur-[4px] brightness-[0.88]",
        )}
      >
        <Header
          backgroundClass="bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/65"
          title={
            <span className="text-[17px] font-medium tracking-[-0.02em] text-[#1F2435]">
              새 모임 만들기
            </span>
          }
        />

        <main className="mx-auto flex w-full max-w-[420px] flex-col gap-6 px-4 pb-10 pt-[72px]">
          {errorMessage ? (
            <div className="rounded-[20px] border border-[#F2D4D4] bg-[#FFF7F7] px-4 py-3 text-[13px] font-medium text-[#C15D5D]">
              {errorMessage}
            </div>
          ) : null}

          <section className="space-y-2">
            <h2 className="text-[15px] font-medium text-[#1F2435]">
              커버 이미지
            </h2>

            <div
              className="rounded-[24px] border-2 border-dashed border-[#E4E7EC] bg-gray-50 px-6 py-8"
              onClick={handlePickCover}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  handlePickCover();
                }
              }}
              role="button"
              tabIndex={0}
            >
              {coverPreview ? (
                <div className="mb-4 overflow-hidden rounded-[18px]">
                  <img
                    src={coverPreview}
                    alt="커버 이미지 미리보기"
                    className="h-36 w-full object-cover"
                  />
                </div>
              ) : null}

              <div className="flex flex-col items-center gap-2 text-center">
                <div className="mb-1 flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#ECE9FF]">
                  <img
                    src={imageUploadIcon}
                    alt=""
                    className="h-[24px] w-[24px] object-contain"
                  />
                </div>
                <p className="text-[16px] font-medium text-[#8A90A0]">
                  이미지 업로드
                </p>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleCoverChange}
              />
            </div>
          </section>

          <section className="space-y-2">
            <label
              htmlFor="group-name"
              className="text-[15px] font-medium text-[#1F2435]"
            >
              모임 이름
            </label>
            <input
              id="group-name"
              value={groupName}
              onChange={(event) => setGroupName(event.target.value)}
              placeholder="예: 제주도 여행 적금"
              className="h-[52px] w-full rounded-[18px] border border-[#E4E7EC] bg-gray-50 px-4 text-[15px] text-[#1F2435] outline-none transition-colors placeholder:text-[#98A2B3] focus:border-primary/50"
            />
          </section>

          <section className="space-y-3">
            <h3 className="text-[15px] font-medium text-[#1F2435]">
              카테고리
            </h3>
            <div className="flex items-stretch justify-between gap-2">
              {categoryOptions.map((category) => {
                const active = selectedCategory === category.key;

                return (
                  <button
                    key={category.key}
                    type="button"
                    onClick={() => setSelectedCategory(category.key)}
                    className={cn(
                      "flex h-[88px] w-[56px] shrink-0 flex-col items-center justify-center gap-2 rounded-[22px] border text-[11px] font-medium outline-none transition-colors",
                      active
                        ? "border-primary/40 bg-primary/10 text-primary ring-1 ring-primary/25"
                        : "border-[#E4E7EC] bg-white text-[#4B5563] hover:bg-[#F8F9FB]",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "text-[22px] leading-none",
                        active ? "" : "opacity-75",
                      )}
                    >
                      {category.icon}
                    </span>
                    <span className="whitespace-nowrap leading-none">
                      {category.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="space-y-2">
            <label
              htmlFor="target-amount"
              className="text-[15px] font-medium text-[#1F2435]"
            >
              목표 금액
            </label>
            <input
              id="target-amount"
              inputMode="numeric"
              value={targetAmount > 0 ? `₩${formatKRW(targetAmount)}` : ""}
              onChange={(event) =>
                setTargetAmount(
                  Number(event.target.value.replace(/[^\d]/g, "")) || 0,
                )
              }
              className="h-[52px] w-full rounded-[18px] border border-[#E4E7EC] bg-gray-50 px-4 text-[15px] font-medium text-[#1F2435] outline-none transition-colors placeholder:text-[#98A2B3] focus:border-primary/50"
              placeholder="0"
            />
            <p className="text-right text-[13px] font-medium text-[#8A90A0]">
              최소 100,000원 이상 설정해 주세요.
            </p>
          </section>

          <section className="space-y-2">
            <label
              htmlFor="member-contribution"
              className="text-[15px] font-medium text-[#1F2435]"
            >
              멤버별 투자 금액
            </label>
            <input
              id="member-contribution"
              inputMode="numeric"
              value={
                memberContribution > 0
                  ? `₩${formatKRW(memberContribution)}`
                  : ""
              }
              onChange={(event) =>
                setMemberContribution(
                  Number(event.target.value.replace(/[^\d]/g, "")) || 0,
                )
              }
              className="h-[52px] w-full rounded-[18px] border border-[#E4E7EC] bg-gray-50 px-4 text-[15px] font-medium text-[#1F2435] outline-none transition-colors placeholder:text-[#98A2B3] focus:border-primary/50"
              placeholder="0"
            />
            <p className="text-right text-[13px] font-medium text-[#8A90A0]">
              최소 10,000원 이상 설정해 주세요.
            </p>
          </section>

          <section className="space-y-2">
            <label
              htmlFor="end-date"
              className="text-[15px] font-medium text-[#1F2435]"
            >
              목표 종료일
            </label>
            <div className="relative">
              <div className="flex h-[52px] w-full items-center justify-between rounded-[18px] border border-[#E4E7EC] bg-gray-50 px-4 text-[15px] text-[#1F2435]">
                <span>{endDate || "날짜를 선택해 주세요"}</span>
                <img
                  src={calenderIcon}
                  alt=""
                  className="h-[20px] w-[18px] shrink-0 object-contain"
                />
              </div>
              <input
                id="end-date"
                type="date"
                min={today}
                value={endDate}
                onChange={(event) => setEndDate(event.target.value)}
                className="hide-date-picker absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0"
              />
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-[15px] font-medium text-[#1F2435]">
                멤버 초대
              </label>
              <button
                type="button"
                onClick={() => {
                  setIsSelfInvited(true);
                  setInvitedIds([]);
                }}
                className="text-[14px] font-medium text-primary"
              >
                나만 먼저 시작하기
              </button>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center">
                {displayedMembers.map((friend, index) => (
                  <div
                    key={friend.id}
                    className={cn("relative", index > 0 && "-ml-1.5")}
                  >
                    <FriendAvatar
                      friend={friend}
                      className="h-10 w-10 border border-white"
                    />

                    {friend.id === selfInviteMember.id ? (
                      <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full bg-primary px-1.5 py-[1px] text-[9px] font-semibold leading-none text-white">
                        나
                      </span>
                    ) : null}

                    <button
                      type="button"
                      onClick={() => handleRemoveInvite(friend.id)}
                      className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full border border-[#D8DCE5] bg-white"
                      aria-label={`${friend.name} 초대 취소`}
                    >
                      <img src={xIcon} alt="" className="h-[8px] w-[8px]" />
                    </button>
                  </div>
                ))}

                {!isSelfInvited && invitedIds.length < MAX_INVITE_COUNT ? (
                  <button
                    type="button"
                    onClick={() => setInviteModalOpen(true)}
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-full border border-white bg-gray-50 text-[#98A2B3]",
                      displayedMembers.length > 0 && "-ml-1.5",
                    )}
                    aria-label="멤버 추가"
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      person_add
                    </span>
                  </button>
                ) : null}
              </div>

              <button
                type="button"
                onClick={() => void copyInviteLink()}
                className="flex h-10 items-center rounded-full bg-gray-50 px-5 text-[14px] font-medium text-[#667085]"
              >
                {copied ? "링크 복사됨" : "현재 페이지 링크 복사"}
              </button>
            </div>

            <p className="text-[12px] font-medium text-[#98A2B3]">
              초대 대상 목록 API가 아직 없어 현재는 직접 공유 링크 또는 나만
              시작하기만 사용할 수 있습니다.
            </p>
          </section>

          <section className="pt-1">
            <button
              type="button"
              onClick={() => void handleCreateGroup()}
              disabled={!isCreateEnabled || !userKey || isSubmitting}
              className={cn(
                "h-[54px] w-full rounded-[28px] text-[18px] font-medium text-white transition-transform",
                isCreateEnabled
                  ? "bg-primary shadow-[0_14px_28px_rgba(84,43,233,0.28)] active:scale-[0.98]"
                  : "text-white shadow-[0_14px_30px_rgba(111,106,216,0.28)] disabled:bg-[#6F6AD8]/70 disabled:text-white/80 disabled:shadow-[0_14px_30px_rgba(111,106,216,0.18)]",
              )}
            >
              {isSubmitting ? "생성 중..." : "모임 만들기"}
            </button>
          </section>
        </main>
      </div>

      <InviteMembersModal
        open={inviteModalOpen}
        friends={availableInviteFriends}
        invitedIds={invitedIds}
        onToggleInvite={toggleInvite}
        onSearchChange={setInviteSearchQuery}
        onClose={() => setInviteModalOpen(false)}
      />
    </div>
  );
};

export default GroupAccountCreatePage;
