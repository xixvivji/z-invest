import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { bindForegroundMessageListener, ensureFcmRegisteredSilently } from "@/shared/lib/fcm/fcmClient";

type ToastItem = {
  id: string;
  title: string;
  body: string;
  link: string;
};

export default function PushNotificationBootstrap() {
  const navigate = useNavigate();
  const [toasts, setToasts] = useState<ToastItem[]>([]);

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
    <div className="pointer-events-none fixed right-4 top-20 z-[1000] flex w-[320px] max-w-[calc(100vw-2rem)] flex-col gap-3">
      {toasts.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => navigate(item.link)}
          className="pointer-events-auto rounded-2xl border border-[#E5E7EF] bg-white/95 px-4 py-3 text-left shadow-[0_14px_30px_rgba(24,39,75,0.14)] backdrop-blur"
        >
          <p className="text-[14px] font-bold text-[#232638]">{item.title}</p>
          <p className="mt-1 text-[13px] leading-5 text-[#5F6475]">{item.body}</p>
        </button>
      ))}
    </div>
  );
}
