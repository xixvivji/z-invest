import { useEffect, useId, useMemo, useState } from "react";
import searchIcon from "@/shared/assets/icons/search.svg";
import { cn } from "@/shared/lib/utils/cn";
import type { InviteFriendItem } from "@/pages/group-account/shared/groupAccountInviteMock";

interface InviteMembersModalProps {
  open: boolean;
  friends: InviteFriendItem[];
  invitedIds: string[];
  onToggleInvite: (friendId: string) => void;
  onClose: () => void;
}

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

export function InviteMembersModal({
  open,
  friends,
  invitedIds,
  onToggleInvite,
  onClose,
}: InviteMembersModalProps) {
  const titleId = useId();
  const [searchText, setSearchText] = useState("");

  useEffect(() => {
    if (!open) {
      setTimeout(() => setSearchText(""), 0);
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
  }, [open, onClose]);

  const filteredFriends = useMemo(() => {
    const normalized = searchText.trim().toLowerCase();

    if (!normalized) {
      return friends;
    }

    return friends.filter(
      (friend) =>
        friend.name.toLowerCase().includes(normalized) ||
        friend.handle.toLowerCase().includes(normalized),
    );
  }, [friends, searchText]);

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
            멤버 초대하기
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
              onChange={(event) => setSearchText(event.target.value)}
              className="h-full w-full bg-transparent text-[14px] text-[#374151] outline-none placeholder:text-[14px] placeholder:text-[#A9B1C0]"
              placeholder="친구 검색 (이름, 아이디)"
            />
          </div>

          <div className="pb-1 pt-4 min-h-[500px]">
            <h3 className="px-0.5 pb-3 text-[12px] font-medium tracking-[-0.01em] text-[#B0B7C3]">
              팔로잉
            </h3>

            {filteredFriends.length === 0 ? (
              <div className="flex h-24 items-center justify-center text-[14px] text-[#B0B7C3]">
                검색 결과가 없어요.
              </div>
            ) : (
              filteredFriends.map((friend) => {
                const invited = invitedIds.includes(friend.id);

                return (
                  <div
                    key={friend.id}
                    className="flex items-center justify-between py-[11px]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <FriendAvatar
                        friend={friend}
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
                      onClick={() => onToggleInvite(friend.id)}
                      className={cn(
                        "flex h-[28px] min-w-[58px] items-center justify-center rounded-full px-4 text-[13px] font-semibold leading-none transition-all",
                        invited
                          ? "min-w-0 bg-transparent px-0 text-[#B0B7C3] hover:text-[#9AA2B2]"
                          : "bg-primary text-white shadow-[0_6px_14px_rgba(123,115,232,0.26)] hover:bg-[#7168DF]",
                      )}
                    >
                      {invited ? "초대됨" : "초대"}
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
