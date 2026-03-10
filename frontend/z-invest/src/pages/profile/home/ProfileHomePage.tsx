import { Link, useNavigate } from "react-router-dom";

import { getIconStyle } from "@/widgets/header/Header";

const groupItems = [
  {
    id: "us-study",
    title: "미국 주식 스터디",
    progress: 70,
    badge: "미",
    tone: "bg-blue-100 text-blue-500",
  },
  {
    id: "dividend",
    title: "배당금 모으기",
    progress: 45,
    badge: "배",
    tone: "bg-green-100 text-green-500",
  },
] as const;

const settingLinks = [
  {
    id: "persona",
    label: "투자 성향 테스트",
    to: "/investment-test",
    badge: "투",
  },
  {
    id: "support",
    label: "고객센터",
    to: "#",
    badge: "문",
  },
  {
    id: "settings",
    label: "설정",
    to: "/profile/settings",
    badge: "설",
  },
] as const;

const ProfileHomePage = () => {
  const navigate = useNavigate();

  return (
    <section className="min-h-[calc(100vh-80px)] bg-slate-50 pb-[calc(96px+env(safe-area-inset-bottom))]">
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-100 bg-white px-4 py-3">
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
        <h1 className="text-lg font-bold text-slate-900">프로필</h1>
        <button
          type="button"
          onClick={() => navigate("/profile/settings")}
          className="flex h-10 w-10 items-center justify-center text-slate-800"
          aria-label="설정"
        >
          <span
            className="h-5 w-5 bg-current"
            style={getIconStyle("/icons/header/setting.svg")}
          />
        </button>
      </header>

      <div className="space-y-6 px-4 py-5">
        <section className="flex flex-col items-center">
          <div className="relative mb-4">
            <div className="flex h-28 w-28 items-center justify-center rounded-full bg-[linear-gradient(135deg,#7D7BEF_0%,#A3D46F_100%)] text-3xl font-extrabold text-white shadow-lg">
              K
            </div>
            <div className="absolute bottom-1 right-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-blue-600 text-xs font-bold text-white">
              Z
            </div>
          </div>
          <p className="text-[22px] font-extrabold text-slate-900">
            @kim_invest
          </p>
          <p className="mt-1 text-sm text-slate-500">성장주 투자 애호가</p>
          <Link
            to="/profile/edit"
            className="mt-5 inline-flex h-11 min-w-[188px] items-center justify-center rounded-full bg-slate-100 px-6 text-sm font-bold text-slate-800"
          >
            프로필 편집
          </Link>
        </section>

        <section className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              팔로워
            </p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">
              1,200
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              팔로잉
            </p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">345</p>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-blue-200 bg-blue-50">
          <div className="space-y-3 p-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-sm font-bold text-blue-600">
                AI
              </div>
              <h2 className="text-lg font-bold text-slate-900">
                성장주 투자 애호가
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-slate-600">
              <span className="font-bold text-blue-600">AI 분석:</span> 장기적인
              자본 성장 가능성이 높은 종목을 선호하며, 중간 이상 수준의
              리스크를 감수하는 성향입니다.
            </p>
            <button
              type="button"
              className="inline-flex items-center gap-1 text-sm font-bold text-blue-600"
            >
              자세히 보기
              <span className="text-base">›</span>
            </button>
          </div>
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">내 그룹</h2>
            <button type="button" className="text-sm font-bold text-blue-600">
              전체보기
            </button>
          </div>
          <div className="space-y-3">
            {groupItems.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm"
              >
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold ${item.tone}`}
                    >
                      {item.badge}
                    </div>
                    <p className="font-bold text-slate-800">{item.title}</p>
                  </div>
                  <p className="text-xs font-bold text-slate-500">
                    {item.progress}%
                  </p>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-blue-600"
                    style={{ width: `${item.progress}%` }}
                  />
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-100 bg-white px-4 shadow-sm">
          {settingLinks.map((item, index) => (
            <Link
              key={item.id}
              to={item.to}
              className={`flex items-center justify-between py-4 ${
                index !== settingLinks.length - 1
                  ? "border-b border-slate-100"
                  : ""
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-500">
                  {item.badge}
                </div>
                <span className="font-medium text-slate-700">{item.label}</span>
              </div>
              <span className="text-slate-400">›</span>
            </Link>
          ))}
        </section>
      </div>
    </section>
  );
};

export default ProfileHomePage;
