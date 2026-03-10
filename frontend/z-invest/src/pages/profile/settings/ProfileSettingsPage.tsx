import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { getIconStyle } from "@/widgets/header/Header";

type ToggleItem = {
  id: "all" | "price" | "group";
  label: string;
  badge: string;
};

const toggleRows: ToggleItem[] = [
  { id: "all", label: "전체 알림", badge: "알" },
  { id: "price", label: "가격 알림", badge: "가" },
  { id: "group", label: "그룹 활동", badge: "그" },
];

const serviceLinks = [
  { id: "terms", label: "이용약관", badge: "약" },
  { id: "privacy", label: "개인정보 처리방침", badge: "정" },
] as const;

const ProfileSettingsPage = () => {
  const navigate = useNavigate();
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
    <section className="min-h-[calc(100vh-68px)] bg-slate-50 pb-8">
      <header className="sticky top-0 z-20 flex items-center border-b border-slate-200 bg-slate-50 px-4 py-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex h-10 w-10 items-center justify-center text-slate-800"
          aria-label="뒤로가기"
        >
          <span
            className="h-5 w-5 bg-current"
            style={getIconStyle("/icons/header/back.svg")}
          />
        </button>
        <h1 className="flex-1 pr-10 text-center text-lg font-bold text-slate-900">
          설정
        </h1>
      </header>

      <div className="space-y-6 px-4 pt-6">
        <section className="space-y-1">
          <h2 className="pb-2 text-sm font-semibold text-slate-500">계정</h2>
          <Link
            to="/profile/edit"
            className="flex items-center justify-between rounded-xl py-2"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-blue-600">
                프
              </span>
              <span className="font-semibold text-slate-800">
                프로필 편집
              </span>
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
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-blue-600">
                계
              </span>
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
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-blue-600">
                    {item.badge}
                  </span>
                  <span className="font-semibold text-slate-800">
                    {item.label}
                  </span>
                </div>
                <span
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    enabled ? "bg-blue-600" : "bg-slate-300"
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
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-slate-500">
                  {item.badge}
                </span>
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
            className="mt-4 w-full text-center text-sm font-semibold text-red-500"
          >
            회원탈퇴
          </button>
        </section>
      </div>
    </section>
  );
};

export default ProfileSettingsPage;
