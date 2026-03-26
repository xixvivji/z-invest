import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  bindForegroundMessageListener,
  ensureFcmRegisteredSilently,
} from "@/shared/lib/fcm/fcmClient";
import { useNotificationStore } from "@/shared/store/useNotificationStore";

type ToastItem = {
  id: string;
  title: string;
  body: string;
  link: string;
};

type ToastTone = {
  badgeLabel: string;
  accentClassName: string;
  iconClassName: string;
  icon: string;
};

function getToastTone(title: string, body: string): ToastTone {
  const normalized = `${title} ${body}`.toLowerCase();

  if (
    normalized.includes("초대") ||
    normalized.includes("invite") ||
    normalized.includes("모임")
  ) {
    return {
      badgeLabel: "GROUP",
      accentClassName:
        "from-[#DDF8E6] via-[#F5FFF8] to-white border-[#B9E5C8]",
      iconClassName: "bg-[#1F9D55] text-white",
      icon: "G",
    };
  }

  if (
    normalized.includes("투표") ||
    normalized.includes("vote") ||
    normalized.includes("투자")
  ) {
    return {
      badgeLabel: "VOTE",
      accentClassName:
        "from-[#FFF4CC] via-[#FFFCF1] to-white border-[#F0D98A]",
      iconClassName: "bg-[#D7A100] text-white",
      icon: "V",
    };
  }

  if (
    normalized.includes("해산") ||
    normalized.includes("취소") ||
    normalized.includes("거절") ||
    normalized.includes("cancel")
  ) {
    return {
      badgeLabel: "ALERT",
      accentClassName:
        "from-[#FFE0D9] via-[#FFF7F4] to-white border-[#F3B9AA]",
      iconClassName: "bg-[#E05A33] text-white",
      icon: "!",
    };
  }

  return {
    badgeLabel: "NOTICE",
    accentClassName:
      "from-[#E5F0FF] via-[#F7FAFF] to-white border-[#C7D9F6]",
    iconClassName: "bg-[#3C6FE1] text-white",
    icon: "N",
  };
}

export default function PushNotificationBootstrap() {
  const navigate = useNavigate();
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const addNotification = useNotificationStore((s) => s.addNotification);

  useEffect(() => {
    const pathname = window.location.pathname;
    const accessToken = window.localStorage.getItem("accessToken");
    if (
      !accessToken ||
      pathname === "/" ||
      pathname.startsWith("/login") ||
      pathname.startsWith("/admin")
    ) {
      return;
    }

    void ensureFcmRegisteredSilently().catch(() => undefined);

    let unsubscribe: (() => void) | undefined;
    void bindForegroundMessageListener(({ title, body, link }) => {
      const next: ToastItem = {
        id: `${Date.now()}-${Math.random()}`,
        title,
        body,
        link,
      };
      setToasts((prev) => [...prev, next]);
      addNotification({
        id: next.id,
        title,
        body,
        link,
        category: getToastTone(title, body).badgeLabel as "GROUP" | "VOTE" | "ALERT" | "NOTICE",
      });
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== next.id));
      }, 4500);
    }).then((cleanup) => {
      unsubscribe = cleanup;
    });

    return () => {
      unsubscribe?.();
    };
  }, []);

  if (toasts.length === 0) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed right-4 top-20 z-[1000] flex w-[360px] max-w-[calc(100vw-2rem)] flex-col gap-3">
      {toasts.map((item) => {
        const tone = getToastTone(item.title, item.body);

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => navigate(item.link)}
            className={`pointer-events-auto relative overflow-hidden rounded-[28px] border bg-gradient-to-br px-4 py-4 text-left shadow-[0_22px_48px_rgba(23,30,55,0.16)] transition hover:translate-y-[-1px] hover:shadow-[0_26px_56px_rgba(23,30,55,0.2)] ${tone.accentClassName}`}
          >
            <div className="absolute inset-x-0 top-0 h-[4px] bg-[linear-gradient(90deg,rgba(255,255,255,0.85),rgba(255,255,255,0.25),rgba(255,255,255,0.85))]" />
            <div className="flex items-start gap-3">
              <span
                className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-[15px] font-black shadow-[0_10px_20px_rgba(0,0,0,0.12)] ${tone.iconClassName}`}
              >
                {tone.icon}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-full bg-white/85 px-2.5 py-1 text-[10px] font-black tracking-[0.18em] text-[#465066]">
                    {tone.badgeLabel}
                  </span>
                  <span className="text-[11px] font-semibold text-[#687287]">
                    지금 확인
                  </span>
                </div>
                <p className="mt-2 text-[15px] font-extrabold leading-5 text-[#202435]">
                  {item.title}
                </p>
                <p className="mt-1 text-[13px] leading-5 text-[#5F6475]">
                  {item.body}
                </p>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
