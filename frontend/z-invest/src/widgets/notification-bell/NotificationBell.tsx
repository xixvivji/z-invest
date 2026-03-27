import { useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  isExternalNotificationLink,
  normalizeNotificationLink,
} from "@/shared/lib/navigation/notificationLink";
import { getIconStyle } from "@/widgets/header/getIconStyle";
import {
  useNotificationStore,
  type NotificationItem,
} from "@/shared/store/useNotificationStore";

const categoryConfig: Record<
  NotificationItem["category"],
  { bg: string; text: string; icon: string }
> = {
  GROUP: { bg: "bg-[#E8F5ED]", text: "text-[#1F9D55]", icon: "G" },
  VOTE: { bg: "bg-[#FFF8E1]", text: "text-[#D7A100]", icon: "V" },
  ALERT: { bg: "bg-[#FFEBE6]", text: "text-[#E05A33]", icon: "!" },
  NOTICE: { bg: "bg-[#EBF2FF]", text: "text-[#3C6FE1]", icon: "N" },
};

const categoryLabel: Record<NotificationItem["category"], string> = {
  GROUP: "모임",
  VOTE: "투표",
  ALERT: "알림",
  NOTICE: "공지",
};

function timeAgo(ts: number): string {
  const diff = Math.floor((Date.now() - ts) / 1000);
  if (diff < 60) return "방금";
  if (diff < 3600) return `${Math.floor(diff / 60)}분`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}시간`;
  return `${Math.floor(diff / 86400)}일`;
}

export default function NotificationBell() {
  const navigate = useNavigate();
  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const notifications = useNotificationStore((s) => s.notifications);
  const panelOpen = useNotificationStore((s) => s.panelOpen);
  const togglePanel = useNotificationStore((s) => s.togglePanel);
  const closePanel = useNotificationStore((s) => s.closePanel);
  const markAsRead = useNotificationStore((s) => s.markAsRead);
  const markAllAsRead = useNotificationStore((s) => s.markAllAsRead);

  const hasUnread = notifications.some((n) => !n.read);
  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (!panelOpen) return;

    listRef.current?.scrollTo(0, 0);

    const handleClickOutside = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        closePanel();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [panelOpen, closePanel]);

  const handleItemClick = (item: NotificationItem) => {
    markAsRead(item.id);
    closePanel();
    const normalizedLink = normalizeNotificationLink(item.link);
    if (isExternalNotificationLink(item.link)) {
      window.location.href = normalizedLink;
      return;
    }
    navigate(normalizedLink);
  };

  return (
    <div className="relative" ref={panelRef}>
      {/* Bell Button */}
      <button
        type="button"
        onClick={togglePanel}
        className="relative flex h-10 w-10 items-center justify-center text-slate-800 active:opacity-60"
        aria-label="알림"
      >
        <span
          className="h-5 w-5 bg-current"
          style={getIconStyle("/icons/header/bell.svg")}
        />
        {hasUnread && (
          <span className="absolute right-1 top-1 flex h-[14px] min-w-[14px] items-center justify-center rounded-full bg-red-500 px-[3px] text-[9px] font-bold leading-none text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {/* Backdrop */}
      {panelOpen && (
        <div className="fixed inset-0 z-[199] bg-black/10" onClick={closePanel} />
      )}

      {/* Panel */}
      {panelOpen && (
        <div className="fixed left-2 right-2 top-14 z-[200] mx-auto max-w-[356px] overflow-hidden rounded-2xl border border-[#e5e7eb] bg-white shadow-[0_12px_32px_rgba(0,0,0,0.12)]">
          {/* Header */}
          <div className="flex h-11 shrink-0 items-center justify-between border-b border-[#f0f0f3] px-4">
            <div className="flex items-center gap-2 whitespace-nowrap">
              <span className="text-[14px] font-bold leading-none text-[#1f2235]">알림</span>
              {unreadCount > 0 && (
                <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold leading-none text-white">
                  {unreadCount}
                </span>
              )}
            </div>
            {hasUnread && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="shrink-0 whitespace-nowrap text-[12px] font-medium leading-none text-[#3C6FE1] active:opacity-60"
              >
                모두 읽음
              </button>
            )}
          </div>

          {/* List */}
          <div ref={listRef} className="max-h-[calc(100vh-200px)] overflow-y-auto overscroll-contain">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16">
                <span
                  className="mb-3 h-8 w-8 bg-[#c4c8d4]"
                  style={getIconStyle("/icons/header/bell.svg")}
                />
                <p className="text-[13px] text-[#9ca3af]">알림이 없습니다</p>
              </div>
            ) : (
              notifications.map((item) => {
                const config = categoryConfig[item.category];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleItemClick(item)}
                    className={`flex w-full items-center gap-2.5 border-b border-[#f5f5f7] px-3 py-2.5 text-left active:bg-[#f5f6f8] ${
                      item.read ? "bg-white" : "bg-[#f8f9ff]"
                    }`}
                  >
                    {/* Category Icon */}
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[11px] font-black ${config.bg} ${config.text}`}
                    >
                      {config.icon}
                    </span>

                    {/* Content */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className={`text-[10px] font-semibold ${config.text}`}>
                          {categoryLabel[item.category]}
                        </span>
                        <span className="text-[10px] text-[#c4c8d4]">
                          {timeAgo(item.createdAt)}
                        </span>
                        {!item.read && (
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
                        )}
                      </div>
                      <p
                        className={`mt-0.5 truncate text-[13px] leading-[18px] ${
                          item.read
                            ? "font-normal text-[#6b7280]"
                            : "font-semibold text-[#1f2235]"
                        }`}
                      >
                        {item.title}
                      </p>
                      {item.body && (
                        <p className="mt-px truncate text-[11px] leading-[16px] text-[#9ca3af]">
                          {item.body}
                        </p>
                      )}
                    </div>

                    {/* Arrow */}
                    <span className="shrink-0 text-[14px] text-[#d1d5db]">&gt;</span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
