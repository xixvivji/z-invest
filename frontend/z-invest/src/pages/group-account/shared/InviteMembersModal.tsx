import { useEffect, useId, useState } from "react";
import type {
  InviteFriendItem,
  SentInviteItem,
} from "@/pages/group-account/shared/groupAccountTypes";
import searchIcon from "@/shared/assets/icons/search.svg";
import { cn } from "@/shared/lib/utils/cn";

interface InviteMembersModalProps {
  open: boolean;
  friends: InviteFriendItem[];
  sentInvites?: SentInviteItem[];
  invitedIds: string[];
  memberIds?: string[];
  onToggleInvite: (friendId: string) => void;
  onCancelInvite?: (invitationId: number) => void;
  onSearchChange?: (query: string) => void;
  onClose: () => void;
}

function FriendAvatar({
  name,
  avatarUrl,
  className,
}: {
  name: string;
  avatarUrl: string | null;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#F3F4F6] text-[#A3ABBC]",
        className,
      )}
    >
      {avatarUrl ? (
        <img src={avatarUrl} alt={name} className="h-full w-full object-cover" />
      ) : (
        <span className="material-symbols-outlined text-[22px]">person</span>
      )}
    </div>
  );
}

export function InviteMembersModal({
  open,
  friends,
  sentInvites = [],
  invitedIds,
  memberIds = [],
  onToggleInvite,
  onCancelInvite,
  onSearchChange,
  onClose,
}: InviteMembersModalProps) {
  const titleId = useId();
  const [searchText, setSearchText] = useState("");

  useEffect(() => {
    if (!open) {
      setTimeout(() => setSearchText(""), 0);
      onSearchChange?.("");
      return;
    }

    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose, onSearchChange]);

  if (!open) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-[120] flex items-end justify-center bg-[#2D3444]/26 backdrop-blur-[3px] sm:items-center"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-[420px] overflow-hidden rounded-t-[30px] bg-white shadow-[0_-12px_40px_rgba(31,35,53,0.18)] sm:rounded-[30px]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#ECEEF4] px-6 pb-[15px] pt-6">
          <h2
            id={titleId}
            className="text-[16px] font-semibold tracking-[-0.02em] text-[#1F2435]"
          >
            멤버 초대
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F4F6FA] text-[#9AA2B2] transition-colors hover:bg-[#ECEFF5]"
            aria-label="닫기"
          >
            <span className="material-symbols-outlined block text-[21px]">
              close
            </span>
          </button>
        </div>

        <div className="max-h-[66vh] overflow-y-auto px-6 pb-[max(env(safe-area-inset-bottom),24px)] pt-4 no-scrollbar">
          <div className="flex h-[42px] items-center rounded-full bg-[#F5F6FA] px-4">
            <img
              src={searchIcon}
              alt=""
              className="mr-2.5 h-4 w-4 shrink-0 object-contain opacity-50"
            />
            <input
              type="text"
              value={searchText}
              onChange={(event) => {
                const nextValue = event.target.value;
                setSearchText(nextValue);
                onSearchChange?.(nextValue);
              }}
              className="h-full w-full bg-transparent text-[14px] text-[#374151] outline-none placeholder:text-[14px] placeholder:text-[#A9B1C0]"
              placeholder="이름 또는 아이디로 검색"
            />
          </div>

          <div className="min-h-[500px] pb-1 pt-4">
            {sentInvites.length > 0 ? (
              <div className="pb-5">
                <h3 className="px-0.5 pb-3 text-[12px] font-medium tracking-[-0.01em] text-[#B0B7C3]">
                  내가 보낸 초대
                </h3>
                <div className="space-y-1">
                  {sentInvites.map((invite) => (
                    <div
                      key={invite.invitationId}
                      className="flex items-center justify-between py-[11px]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <FriendAvatar
                          name={invite.name}
                          avatarUrl={invite.avatarUrl}
                          className="h-[46px] w-[46px]"
                        />
                        <div className="flex min-w-0 flex-col">
                          <span className="truncate text-[15px] font-medium leading-[1.2] text-[#1F2435]">
                            {invite.name}
                          </span>
                          <span className="truncate pt-1 text-[13px] leading-none text-[#98A2B3]">
                            {invite.handle}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onCancelInvite?.(invite.invitationId)}
                        className="flex h-[28px] min-w-[64px] items-center justify-center rounded-full bg-[#FFF1F0] px-4 text-[13px] font-semibold leading-none text-[#D15D5D] transition-all hover:bg-[#FFE4E1]"
                      >
                        취소
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            <h3 className="px-0.5 pb-3 text-[12px] font-medium tracking-[-0.01em] text-[#B0B7C3]">
              초대 가능한 친구
            </h3>

            {friends.length === 0 ? (
              <div className="flex h-24 items-center justify-center text-[14px] text-[#B0B7C3]">
                검색 결과가 없습니다.
              </div>
            ) : (
              friends.map((friend) => {
                const isPendingInvite = sentInvites.some(
                  (invite) => invite.id === friend.id,
                );
                const isMember = memberIds.includes(friend.id);
                const isSelected = invitedIds.includes(friend.id);
                const disabled = isMember || isPendingInvite;
                const label = isMember
                  ? "멤버"
                  : isPendingInvite
                    ? "초대 완료"
                    : isSelected
                      ? "선택 취소"
                      : "초대";

                return (
                  <div
                    key={friend.id}
                    className="flex items-center justify-between py-[11px]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <FriendAvatar
                        name={friend.name}
                        avatarUrl={friend.avatarUrl}
                        className="h-[46px] w-[46px]"
                      />

                      <div className="flex min-w-0 flex-col">
                        <span className="truncate text-[15px] font-medium leading-[1.2] text-[#1F2435]">
                          {friend.name}
                        </span>
                        <span className="truncate pt-1 text-[13px] leading-none text-[#98A2B3]">
                          {friend.handle}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => !disabled && onToggleInvite(friend.id)}
                      disabled={disabled}
                      className={cn(
                        "flex h-[28px] min-w-[64px] items-center justify-center rounded-full px-4 text-[13px] font-semibold leading-none transition-all",
                        disabled
                          ? "cursor-not-allowed bg-[#EEF1F6] text-[#9AA2B2]"
                          : isSelected
                            ? "bg-[#F3F1FF] text-primary hover:bg-[#ECE8FF]"
                            : "bg-primary text-white shadow-[0_6px_14px_rgba(123,115,232,0.26)] hover:bg-[#7168DF]",
                      )}
                    >
                      {label}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
