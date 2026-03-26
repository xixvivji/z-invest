import { useEffect, useRef } from "react";
import { getMyProfile } from "@/shared/api/profile";
import { stompClient } from "@/shared/lib/stompClient";
import { useNotificationStore } from "@/shared/store/useNotificationStore";

type GroupSocketPayload = {
  event?: string;
  title?: string;
  message?: string;
  body?: string;
};

export default function GroupNotificationListener() {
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
            const title = payload.title?.trim();
            const body = payload.body?.trim() || payload.message?.trim() || "";

            if (!title && !body) return;

            const event = payload.event ?? "";
            addNotification({
              id: `${event}-${Date.now()}-${Math.random()}`,
              title: title || "새 알림",
              body,
              link: "/group-account",
              category: "GROUP",
            });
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

  return null;
}
