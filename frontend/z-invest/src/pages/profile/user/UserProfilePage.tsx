import { useState } from "react";

type TabId = "feed" | "portfolio";

const tabButtonClassName =
  "group flex flex-1 items-center justify-center gap-2 py-3 text-[13px] font-bold";

function FeedIcon({ isActive }: { isActive: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`h-[18px] w-[18px] ${isActive ? "text-primary" : "text-[#9da4b7]"}`}
      fill="currentColor"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="8" height="8" rx="1" />
      <rect x="13" y="3" width="8" height="8" rx="1" />
      <rect x="3" y="13" width="8" height="8" rx="1" />
      <rect x="13" y="13" width="8" height="8" rx="1" />
    </svg>
  );
}

function ChartIcon({ isActive }: { isActive: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`h-[18px] w-[18px] ${isActive ? "text-primary" : "text-[#9da4b7]"}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path d="M4 21V10h4v11" />
      <path d="M10 21V4h4v17" />
      <path d="M16 21v-7h4v7" />
    </svg>
  );
}

const UserProfilePage = () => {
  const [activeTab, setActiveTab] = useState<TabId>("feed");

  return (
    <section className="min-h-[calc(100vh-56px)] bg-white pb-10">
      <div className="mx-auto max-w-[420px] px-4 pb-6 pt-8">
        <section className="bg-white px-1 pb-8 pt-2">
          <div className="flex flex-col items-center">
            <div className="relative">
              <div className="h-28 w-28 rounded-full border-[5px] border-[#e8e9f7] bg-[radial-gradient(circle_at_35%_35%,#f4f4f7_10%,#d8dbe4_60%,#c3c8d2_100%)]" />
              <button
                type="button"
                className="absolute bottom-1 right-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-primary text-white"
                aria-label="프로필 설정"
              >
                <span className="text-[11px]">✪</span>
              </button>
            </div>

            <h2 className="mt-4 text-[26px] font-semibold tracking-[-0.04em] text-[#1d2033]">
              사용자 프로필
            </h2>
            <p className="mt-0 text-[15px] font-medium text-[#7d8293]">
              @-
            </p>

            <button
              type="button"
              className="mt-5 h-12 w-full rounded-full bg-primary text-[13px] font-bold text-white shadow-[0_10px_20px_rgba(76,71,238,0.24)]"
            >
              팔로우
            </button>
          </div>

          <section className="mt-8 grid grid-cols-3 rounded-[20px] bg-gray-50 px-3 py-3">
            {[
              { value: "-", label: "팔로워" },
              { value: "-", label: "팔로잉" },
              { value: "-", label: "게시물" },
            ].map((item, index) => (
              <div
                key={item.label}
                className={`text-center ${index < 2 ? "border-r border-[#dfe3ef]" : ""}`}
              >
                <p className="text-[22px] font-extrabold tracking-[-0.03em] text-[#1f2534]">
                  {item.value}
                </p>
                <p className="mt-2 text-[12px] font-semibold text-[#8e92a1]">
                  {item.label}
                </p>
              </div>
            ))}
          </section>

          <section className="mt-9 border-b border-[#ebedf4]">
            <div className="flex">
              <button
                type="button"
                onClick={() => setActiveTab("feed")}
                className={`${tabButtonClassName} ${
                  activeTab === "feed" ? "text-primary" : "text-[#9da4b7]"
                }`}
              >
                <FeedIcon isActive={activeTab === "feed"} />
                숏폼 피드
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("portfolio")}
                className={`${tabButtonClassName} ${
                  activeTab === "portfolio" ? "text-primary" : "text-[#9da4b7]"
                }`}
              >
                <ChartIcon isActive={activeTab === "portfolio"} />
                포트폴리오
              </button>
            </div>

            <div
              className={`h-[3px] w-1/2 rounded-full bg-primary transition-transform duration-200 ${
                activeTab === "portfolio" ? "translate-x-full" : "translate-x-0"
              }`}
            />
          </section>

          {activeTab === "feed" ? (
            <section className="mt-5 rounded-[24px] border border-slate-200 bg-slate-50 px-5 py-10 text-center">
              <h3 className="text-[16px] font-semibold text-slate-900">
                표시할 숏폼이 없습니다
              </h3>
              <p className="mt-2 text-[13px] leading-6 text-slate-500">
                프로필 피드용 더미 데이터를 제거했습니다.
              </p>
            </section>
          ) : (
            <section className="space-y-4 pt-5">
              <article className="rounded-[28px] border border-slate-200 bg-slate-50 px-5 py-8 text-center shadow-[0_8px_20px_rgba(15,23,42,0.03)]">
                <h3 className="text-[18px] font-semibold text-slate-900">
                  포트폴리오 데이터 없음
                </h3>
                <p className="mt-2 text-[13px] leading-6 text-slate-500">
                  자산 구성, 수익률, 보유 자산 더미 데이터를 모두 제거했습니다.
                </p>
              </article>
            </section>
          )}
        </section>
      </div>
    </section>
  );
};

export default UserProfilePage;
