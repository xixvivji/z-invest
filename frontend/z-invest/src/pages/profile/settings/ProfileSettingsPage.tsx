import { useState } from "react";
import { Link } from "react-router-dom";

const ICON_COLOR_CLASS = "text-slate-500";

type ToggleItem = {
  id: "all" | "price" | "group";
  label: string;
  icon: "alert" | "money" | "group";
};

const toggleRows: ToggleItem[] = [
  { id: "all", label: "전체 알림", icon: "alert" },
  { id: "price", label: "가격 알림", icon: "money" },
  { id: "group", label: "그룹 활동", icon: "group" },
];

const serviceLinks = [
  { id: "terms", label: "이용약관", icon: "report" as const },
  { id: "privacy", label: "개인정보 처리방침", icon: "personal" as const },
] as const;

type IconType =
  | "profile"
  | "account"
  | "alert"
  | "money"
  | "group"
  | "report"
  | "personal";

function IconGlyph({ type }: { type: IconType }) {
  switch (type) {
    case "profile":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-4 w-4"
          aria-hidden="true"
        >
          <circle
            cx="12"
            cy="8"
            r="3.25"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M5 19c0-3.1 2.7-5 7-5s7 1.9 7 5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case "account":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-4 w-4"
          aria-hidden="true"
        >
          <rect
            x="3.5"
            y="5.5"
            width="17"
            height="13"
            rx="2.5"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M3.5 10.5h17"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="17" cy="14.5" r="1" fill="currentColor" />
        </svg>
      );
    case "alert":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-4 w-4"
          aria-hidden="true"
        >
          <path
            d="M12 5a4.7 4.7 0 0 0-4.7 4.7v2l-1.6 2.2a1 1 0 0 0 .8 1.6h11a1 1 0 0 0 .8-1.6L16.7 11.7v-2A4.7 4.7 0 0 0 12 5Z"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M10 17.5a2.2 2.2 0 0 0 4 0"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case "money":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-4 w-4"
          aria-hidden="true"
        >
          <rect
            x="4"
            y="6"
            width="16"
            height="12"
            rx="2.2"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <circle
            cx="12"
            cy="12"
            r="2.2"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M7 9.5h.01M17 14.5h.01"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      );
    case "group":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-4 w-4"
          aria-hidden="true"
        >
          <circle
            cx="9"
            cy="9"
            r="2.4"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <circle
            cx="15.5"
            cy="10"
            r="2"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M4.5 18c0-2.5 2-4 4.5-4s4.5 1.5 4.5 4"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M13 17.8c.3-1.7 1.8-2.8 3.8-2.8 1.3 0 2.3.4 3 1.1"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case "report":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-4 w-4"
          aria-hidden="true"
        >
          <path
            d="M7 4.8h8l3 3V19a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6.8a2 2 0 0 1 2-2Z"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M15 4.8v3h3"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M8.5 12h7M8.5 15.5h7"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case "personal":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-4 w-4"
          aria-hidden="true"
        >
          <rect
            x="5"
            y="4.5"
            width="14"
            height="15"
            rx="2.2"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <circle
            cx="12"
            cy="9"
            r="2"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M8.7 15.3c.7-1.4 2-2.1 3.3-2.1 1.4 0 2.6.7 3.3 2.1"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    default:
      return null;
  }
}

function SettingsIcon({ type }: { type: IconType }) {
  return (
    <span
      className={`flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 ${ICON_COLOR_CLASS}`}
    >
      <IconGlyph type={type} />
    </span>
  );
}

const ProfileSettingsPage = () => {
  const [toggleState, setToggleState] = useState<
    Record<ToggleItem["id"], boolean>
  >({
    all: true,
    price: true,
    group: true,
  });

  const flipToggle = (id: ToggleItem["id"]) => {
    setToggleState((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section className="min-h-[calc(100vh-68px)] bg-white pb-8">
      <div className="space-y-6 px-4 pt-6">
        <section className="space-y-1">
          <h2 className="pb-2 text-sm font-semibold text-slate-500">계정</h2>
          <Link
            to="/profile/edit"
            className="flex items-center justify-between rounded-xl py-2"
          >
            <div className="flex items-center gap-3">
              <SettingsIcon type="profile" />
              <span className="font-semibold text-slate-800">프로필 편집</span>
            </div>
            <span className="text-slate-400">›</span>
          </Link>
        </section>

        <section className="space-y-1">
          <h2 className="pb-2 text-sm font-semibold text-slate-500">계좌</h2>
          <Link
            to="/account/settings"
            className="flex items-center justify-between rounded-xl py-2"
          >
            <div className="flex items-center gap-3">
              <SettingsIcon type="account" />
              <span className="font-semibold text-slate-800">계좌 설정</span>
            </div>
            <span className="text-slate-400">›</span>
          </Link>
        </section>

        <section className="space-y-2">
          <h2 className="pb-2 text-sm font-semibold text-slate-500">알림</h2>
          {toggleRows.map((item) => {
            const enabled = toggleState[item.id];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => flipToggle(item.id)}
                className="flex w-full items-center justify-between rounded-xl py-2 text-left"
              >
                <div className="flex items-center gap-3">
                  <SettingsIcon type={item.icon} />
                  <span className="font-semibold text-slate-800">
                    {item.label}
                  </span>
                </div>
                <span
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    enabled ? "bg-secondary" : "bg-slate-300"
                  }`}
                  aria-hidden="true"
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                      enabled ? "translate-x-5" : "translate-x-1"
                    }`}
                  />
                </span>
              </button>
            );
          })}
        </section>

        <section className="space-y-2">
          <h2 className="pb-2 text-sm font-semibold text-slate-500">서비스</h2>
          {serviceLinks.map((item) => (
            <button
              key={item.id}
              type="button"
              className="flex w-full items-center justify-between rounded-xl py-2 text-left"
            >
              <div className="flex items-center gap-3">
                <SettingsIcon type={item.icon} />
                <span className="font-semibold text-slate-800">
                  {item.label}
                </span>
              </div>
              <span className="text-slate-400">›</span>
            </button>
          ))}
        </section>

        <section className="pt-2">
          <button
            type="button"
            className="h-14 w-full rounded-2xl bg-slate-200 text-base font-semibold text-slate-700"
          >
            로그아웃
          </button>
          <button
            type="button"
            className="mt-4 w-full text-center text-sm font-semibold text-red"
          >
            회원탈퇴
          </button>
        </section>
      </div>
    </section>
  );
};

export default ProfileSettingsPage;
