import { useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getIconStyle } from "@/widgets/header/getIconStyle";
import {
  useNotificationStore,
  type NotificationItem,
} from "@/shared/store/useNotificationStore";

const categoryStyle: Record<
  NotificationItem["category"],
  { bg: string; text: string; label: string }
> = {
  GROUP: { bg: "bg-[#DDF8E6]", text: "text-[#1F9D55]", label: "GROUP" },
  VOTE: { bg: "bg-[#FFF4CC]", text: "text-[#D7A100]", label: "VOTE" },
  ALERT: { bg: "bg-[#FFE0D9]", text: "text-[#E05A33]", label: "ALERT" },
  NOTICE: { bg: "bg-[#E5F0FF]", text: "text-[#3C6FE1]", label: "NOTICE" },
};

function timeAgo(ts: number): string {
  const diff = Math.floor((Date.now() - ts) / 1000);
  if (diff < 60) return "방금 전";
  if (diff < 3600) return `${Math.floor(diff / 60)}분 전`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}시간 전`;
  return `${Math.floor(diff / 86400)}일 전`;
}

export default function NotificationBell() {
  const navigate = useNavigate();
  const panelRef = useRef<HTMLDivElement>(null);

  const notifications = useNotificationStore((s) => s.notifications);
  const panelOpen = useNotificationStore((s) => s.panelOpen);
  const togglePanel = useNotificationStore((s) => s.togglePanel);
  const closePanel = useNotificationStore((s) => s.closePanel);
  const markAsRead = useNotificationStore((s) => s.markAsRead);
  const markAllAsRead = useNotificationStore((s) => s.markAllAsRead);

  const hasUnread = notifications.some((n) => !n.read);

  useEffect(() => {
    if (!panelOpen) return;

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
    navigate(item.link);
  };

  return (
    <div className="relative" ref={panelRef}>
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
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500" />
        )}
      </button>

      {panelOpen && (
        <div className="absolute right-0 top-12 z-[200] w-[340px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-[#e0e2e8] bg-white shadow-[0_18px_40px_rgba(24,39,75,0.15)]">
          <div className="flex items-center justify-between border-b border-[#eef0f4] px-4 py-3">
            <span className="text-[15px] font-bold text-[#1f2235]">알림</span>
            {hasUnread && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="text-[12px] font-medium text-[#3C6FE1] active:opacity-60"
              >
                모두 읽음
              </button>
            )}
          </div>

          <div className="max-h-[400px] overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="px-4 py-10 text-center text-[13px] text-[#9ca3af]">
                알림이 없습니다
              </div>
            ) : (
              notifications.map((item) => {
                const style = categoryStyle[item.category];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleItemClick(item)}
                    className={`flex w-full items-start gap-3 border-b border-[#f3f4f6] px-4 py-3 text-left transition-colors ${
                      item.read ? "bg-white" : "bg-[#f8f9ff]"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-black ${style.bg} ${style.text}`}
                    >
                      {style.label[0]}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[13px] leading-5 ${
                            item.read
                              ? "font-medium text-[#6b7280]"
                              : "font-bold text-[#1f2235]"
                          }`}
                        >
                          {item.title}
                        </span>
                        {!item.read && (
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-[12px] text-[#9ca3af]">
                        {item.body}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#c4c8d4]">
                        {timeAgo(item.createdAt)}
                      </p>
                    </div>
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
