import { useEffect, useRef, useState } from "react";
import { getMyProfile } from "@/shared/api/profile";
import { stompClient } from "@/shared/lib/stompClient";
import { useNotificationStore } from "@/shared/store/useNotificationStore";

type NotificationMessage = {
  id: string;
  title: string;
  body: string;
};

type GroupSocketPayload = {
  event?: string;
  title?: string;
  message?: string;
  body?: string;
};

function buildNotification(payload: GroupSocketPayload): NotificationMessage | null {
  const event = payload.event ?? "";
  const title = payload.title?.trim();
  const body = payload.body?.trim() || payload.message?.trim() || "";

  if (title || body) {
    return {
      id: `${event}-${Date.now()}-${Math.random()}`,
      title: title || "새 알림",
      body,
    };
  }

  return null;
}

export default function GroupNotificationListener() {
  const [notifications, setNotifications] = useState<NotificationMessage[]>([]);
  const addNotification = useNotificationStore((s) => s.addNotification);
  const userKeyRef = useRef<string | null>(null);
  const subscribedRef = useRef(false);
  const subscriptionRef = useRef<{ unsubscribe: () => void } | null>(null);

  useEffect(() => {
    const pathname = window.location.pathname;
    const accessToken = window.localStorage.getItem("accessToken");
    if (
      !accessToken ||
      pathname === "/" ||
      pathname.startsWith("/login") ||
      pathname.startsWith("/admin") ||
      pathname.startsWith("/faq")
    ) {
      return;
    }

    let cancelled = false;

    const subscribeIfPossible = () => {
      if (cancelled || subscribedRef.current || !userKeyRef.current || !stompClient.connected) {
        return;
      }

      subscriptionRef.current = stompClient.subscribe(
        `/topic/notifications/${userKeyRef.current}`,
        (frame) => {
          try {
            const payload = JSON.parse(frame.body) as GroupSocketPayload;
            const next = buildNotification(payload);
            if (!next) return;

            setNotifications((prev) => [...prev, next]);
            addNotification({
              id: next.id,
              title: next.title,
              body: next.body,
              link: "/group-account",
              category: "GROUP",
            });
            window.setTimeout(() => {
              setNotifications((prev) => prev.filter((item) => item.id !== next.id));
            }, 4000);
          } catch (error) {
            console.error("Failed to parse group notification payload", error);
          }
        },
      );
      subscribedRef.current = true;
    };

    const loadProfile = async () => {
      try {
        const res = await getMyProfile();
        const userKey = res.data?.userKey ?? null;
        if (cancelled || !userKey) return;
        userKeyRef.current = userKey;
        subscribeIfPossible();
      } catch {
        // ignore for unauthenticated routes
      }
    };

    void loadProfile();

    const intervalId = window.setInterval(() => {
      subscribeIfPossible();
    }, 1000);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
      subscriptionRef.current?.unsubscribe();
    };
  }, []);

  if (notifications.length === 0) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed right-4 top-20 z-[1000] flex w-[320px] max-w-[calc(100vw-2rem)] flex-col gap-3">
      {notifications.map((item) => (
        <div
          key={item.id}
          className="rounded-2xl border border-[#E5E7EF] bg-white/95 px-4 py-3 shadow-[0_14px_30px_rgba(24,39,75,0.14)] backdrop-blur"
        >
          <p className="text-[14px] font-bold text-[#232638]">{item.title}</p>
          <p className="mt-1 text-[13px] leading-5 text-[#5F6475]">{item.body}</p>
        </div>
      ))}
    </div>
  );
}
