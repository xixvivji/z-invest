import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { useNavigate } from "react-router-dom";
import airplaneIcon from "@/shared/assets/icons/airplane.svg";
import calenderIcon from "@/shared/assets/icons/calender.svg";
import carIcon from "@/shared/assets/icons/car.svg";
import diamondIcon from "@/shared/assets/icons/diamond.svg";
import giftIcon from "@/shared/assets/icons/gift.svg";
import houseIcon from "@/shared/assets/icons/house.svg";
import imageUploadIcon from "@/shared/assets/icons/iamage_upload.svg";
import { InviteMembersModal } from "@/pages/group-account/shared/InviteMembersModal";
import {
  groupAccountInviteFriends,
  type InviteFriendItem,
} from "@/pages/group-account/shared/groupAccountInviteMock";
import { cn } from "@/shared/lib/utils/cn";
import { Header } from "@/widgets/header/Header";

type CategoryKey = "travel" | "car" | "home" | "gift" | "other";

interface CategoryOption {
  key: CategoryKey;
  label: string;
  iconSrc: string;
}

const categoryOptions: CategoryOption[] = [
  { key: "travel", label: "여행", iconSrc: airplaneIcon },
  { key: "car", label: "자동차", iconSrc: carIcon },
  { key: "home", label: "집", iconSrc: houseIcon },
  { key: "gift", label: "선물", iconSrc: giftIcon },
  { key: "other", label: "기타", iconSrc: diamondIcon },
];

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

function formatInputDate(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");

  return `${year}-${month}-${day}`;
}

const today = formatInputDate(new Date());

const GroupAccountCreatePage = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const copiedTimeoutRef = useRef<number | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [groupName, setGroupName] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryKey>("travel");
  const [targetAmount, setTargetAmount] = useState(3_000_000);
  const [memberContribution, setMemberContribution] = useState(500_000);
  const [endDate, setEndDate] = useState("");
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [invitedIds, setInvitedIds] = useState<string[]>(["f2"]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    return () => {
      if (coverPreview) {
        URL.revokeObjectURL(coverPreview);
      }
    };
  }, [coverPreview]);

  useEffect(() => {
    return () => {
      if (copiedTimeoutRef.current) {
        window.clearTimeout(copiedTimeoutRef.current);
      }
    };
  }, []);

  const invitedMembers = useMemo(
    () =>
      groupAccountInviteFriends.filter((friend) =>
        invitedIds.includes(friend.id),
      ),
    [invitedIds],
  );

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

    setCoverPreview(URL.createObjectURL(file));
  };

  const toggleInvite = (friendId: string) => {
    setInvitedIds((prev) =>
      prev.includes(friendId)
        ? prev.filter((id) => id !== friendId)
        : [...prev, friendId],
    );
  };

  const copyInviteLink = async () => {
    try {
      await navigator.clipboard.writeText(
        "https://investment-mvp-pwa/groups/invite/demo-link",
      );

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

  const openInviteModal = () => {
    setInviteModalOpen(true);
  };

  const closeInviteModal = () => {
    setInviteModalOpen(false);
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

        <main className="mx-auto flex w-full max-w-[420px] flex-col gap-6 px-4 pb-[calc(96px+env(safe-area-inset-bottom))] pt-[72px]">
          <section className="space-y-2">
            <h2 className="text-[15px] font-medium text-[#1F2435]">
              커버 이미지
            </h2>

            <div
              className="rounded-[24px] border-2 border-dashed border-[#E4E7EC] bg-[#F3F4F6] px-6 py-8"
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
                    alt="커버 미리보기"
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
              placeholder="예: 제주도 여행 자금, 드림카 펀드"
              className="h-[52px] w-full rounded-[18px] border border-[#E4E7EC] bg-[#F3F4F6] px-4 text-[15px] text-[#1F2435] outline-none transition-colors placeholder:text-[#98A2B3] focus:border-primary/50"
            />
          </section>

          <section className="space-y-3">
            <h3 className="text-[15px] font-medium text-[#1F2435]">카테고리</h3>
            <div className="flex items-stretch justify-between gap-2">
              {categoryOptions.map((category) => {
                const active = selectedCategory === category.key;

                return (
                  <button
                    key={category.key}
                    type="button"
                    onClick={() => setSelectedCategory(category.key)}
                    className={cn(
                      "flex h-[88px] w-[56px] shrink-0 flex-col items-center justify-center gap-2 rounded-[22px] border text-[11px] font-medium transition-colors",
                      active
                        ? "border-primary bg-white text-primary"
                        : "border-[#E4E7EC] bg-white text-[#4B5563] hover:bg-[#F8F9FB]",
                    )}
                  >
                    <img
                      src={category.iconSrc}
                      alt=""
                      className={cn(
                        "h-6 w-6 object-contain",
                        active ? "" : "opacity-75",
                      )}
                    />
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
              value={targetAmount > 0 ? `₩ ${formatKRW(targetAmount)}` : ""}
              onChange={(event) =>
                setTargetAmount(
                  Number(event.target.value.replace(/[^\d]/g, "")) || 0,
                )
              }
              className="h-[52px] w-full rounded-[18px] border border-[#E4E7EC] bg-[#F3F4F6] px-4 text-[15px] font-medium text-[#1F2435] outline-none transition-colors placeholder:text-[#98A2B3] focus:border-primary/50"
              placeholder="0"
            />
            <p className="text-right text-[13px] font-medium text-[#8A90A0]">
              최소 100,000원 이상 설정해주세요.
            </p>
          </section>

          <section className="space-y-2">
            <label
              htmlFor="member-contribution"
              className="text-[15px] font-medium text-[#1F2435]"
            >
              멤버 별 투자 금액
            </label>
            <input
              id="member-contribution"
              inputMode="numeric"
              value={
                memberContribution > 0
                  ? `₩ ${formatKRW(memberContribution)}`
                  : ""
              }
              onChange={(event) =>
                setMemberContribution(
                  Number(event.target.value.replace(/[^\d]/g, "")) || 0,
                )
              }
              className="h-[52px] w-full rounded-[18px] border border-[#E4E7EC] bg-[#F3F4F6] px-4 text-[15px] font-medium text-[#1F2435] outline-none transition-colors placeholder:text-[#98A2B3] focus:border-primary/50"
              placeholder="0"
            />
            <p className="text-right text-[13px] font-medium text-[#8A90A0]">
              최소 10,000원 이상 설정해주세요.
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
              <div className="flex h-[52px] w-full items-center justify-between rounded-[18px] border border-[#E4E7EC] bg-[#F3F4F6] px-4 text-[15px] text-[#98A2B3]">
                <span>{endDate || "년/월/일"}</span>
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
                className="text-[14px] font-medium text-primary"
              >
                나중에 초대하기
              </button>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center">
                {invitedMembers.slice(0, 1).map((friend) => (
                  <FriendAvatar
                    key={friend.id}
                    friend={friend}
                    className="h-10 w-10 border border-white"
                  />
                ))}

                <button
                  type="button"
                  onClick={openInviteModal}
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-full border border-white bg-[#F3F4F6] text-[#98A2B3]",
                    invitedMembers.length > 0 && "-ml-1.5",
                  )}
                  aria-label="멤버 추가"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    person_add
                  </span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => void copyInviteLink()}
                className="flex h-10 items-center rounded-full bg-[#F3F4F6] px-5 text-[14px] font-medium text-[#667085]"
              >
                {copied ? "링크 복사됨" : "+ 초대 링크 복사"}
              </button>
            </div>
          </section>
        </main>

        <div className="fixed bottom-0 left-1/2 z-30 w-full max-w-[420px] -translate-x-1/2 border-t border-[#EEF0F3] bg-white/90 p-4 backdrop-blur-md">
          <button
            type="button"
            onClick={() => navigate("/group-account")}
            className="h-14 w-full rounded-[18px] bg-primary text-[18px] font-medium text-white shadow-[0_14px_28px_rgba(84,43,233,0.28)] transition-transform active:scale-[0.98]"
          >
            모임 만들기
          </button>
        </div>
      </div>

      <InviteMembersModal
        open={inviteModalOpen}
        friends={groupAccountInviteFriends}
        invitedIds={invitedIds}
        onToggleInvite={toggleInvite}
        onClose={closeInviteModal}
      />
    </div>
  );
};

export default GroupAccountCreatePage;
