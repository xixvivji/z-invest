import { useState } from "react";
import { Link } from "react-router-dom";

type TabId = "mine" | "liked";

type ShortCard = {
  id: string;
  views: string;
  kind:
    | "monitor"
    | "device"
    | "beach-frame"
    | "sky"
    | "title-play"
    | "beach-play";
};

const shortTabs: { id: TabId; label: string }[] = [
  { id: "mine", label: "내 숏폼" },
  { id: "liked", label: "좋아요한 영상" },
];

const myShorts: ShortCard[] = [
  { id: "mine-1", views: "1.2k", kind: "monitor" },
  { id: "mine-2", views: "856", kind: "device" },
  { id: "mine-3", views: "3.4k", kind: "beach-frame" },
  { id: "mine-4", views: "420", kind: "sky" },
  { id: "mine-5", views: "2.1k", kind: "title-play" },
  { id: "mine-6", views: "98", kind: "beach-play" },
];

const likedShorts: ShortCard[] = [
  { id: "liked-1", views: "2.8k", kind: "beach-play" },
  { id: "liked-2", views: "1.6k", kind: "sky" },
  { id: "liked-3", views: "760", kind: "monitor" },
  { id: "liked-4", views: "5.3k", kind: "device" },
  { id: "liked-5", views: "1.1k", kind: "beach-frame" },
  { id: "liked-6", views: "640", kind: "title-play" },
];

const renderShortArt = (kind: ShortCard["kind"]) => {
  switch (kind) {
    case "monitor":
      return (
        <>
          <div className="absolute inset-0 bg-[linear-gradient(160deg,#2d2d29_0%,#171717_70%)]" />
          <div className="absolute bottom-[32%] left-[16%] right-[16%] rounded-[10px] border border-[#d0d0cf]/70 bg-[#161616] p-1 shadow-[0_10px_22px_rgba(0,0,0,0.35)]">
            <div className="h-12 rounded-[6px] border border-[#f6f3e9]/60 bg-[linear-gradient(180deg,#d9f3f7_0%,#7b8b89_45%,#efe1c7_100%)]" />
          </div>
        </>
      );
    case "device":
      return (
        <>
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#c2b2a2_0%,#b7a793_100%)]" />
          <div className="absolute left-[13%] right-[13%] top-[24%] rounded-[10px] bg-[linear-gradient(180deg,#ece7e0_0%,#d0cbc4_100%)] p-6 shadow-[0_14px_24px_rgba(0,0,0,0.22)]">
            <div className="flex aspect-square items-center justify-center rounded-[8px] border border-[#b5afa7] bg-[linear-gradient(180deg,#f6f6f5_0%,#cfcfcf_100%)]">
              <div className="h-4 w-4 rounded-[3px] border-2 border-[#666560]" />
            </div>
          </div>
        </>
      );
    case "beach-frame":
      return (
        <>
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#4d4d4d_0%,#2e2e2e_100%)]" />
          <div className="absolute bottom-[30%] left-[10%] right-[10%] rounded-[4px] bg-[#101010] p-1 shadow-[0_10px_18px_rgba(0,0,0,0.35)]">
            <div className="h-10 rounded-[2px] bg-[linear-gradient(180deg,#dfeef8_0%,#bed8ea_45%,#e7dcc6_46%,#ccb896_100%)]" />
          </div>
        </>
      );
    case "sky":
      return (
        <>
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#c8dde8_0%,#9dc1dc_48%,#d8bf98_49%,#b68d68_100%)]" />
          <div className="absolute left-[16%] top-[18%] h-10 w-12 rounded-full bg-white/90 blur-[1px]" />
          <div className="absolute left-[30%] top-[24%] h-8 w-10 rounded-full bg-white/85 blur-[1px]" />
        </>
      );
    case "title-play":
      return (
        <>
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#7d8782_0%,#c5cfcb_100%)]" />
          <div className="absolute inset-x-0 top-[42%] text-center text-[10px] font-semibold uppercase tracking-[0.28em] text-white/45">
            Moments
          </div>
          <div className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/18 backdrop-blur-sm">
            <div className="ml-1 h-0 w-0 border-y-[8px] border-y-transparent border-l-[12px] border-l-white/90" />
          </div>
        </>
      );
    case "beach-play":
      return (
        <>
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#ede4dd_0%,#d8c4b6_100%)]" />
          <div className="absolute left-[12%] right-[12%] top-[22%] rounded-[4px] bg-[#f8f4ef] p-1">
            <div className="relative h-14 rounded-[2px] bg-[linear-gradient(180deg,#dff1fb_0%,#a9d0e7_48%,#f0dfc4_49%,#d7b98d_100%)]">
              <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
                <div className="ml-1 h-0 w-0 border-y-[6px] border-y-transparent border-l-[10px] border-l-white/90" />
              </div>
            </div>
          </div>
        </>
      );
  }
};

const ProfileHomePage = () => {
  const [activeTab, setActiveTab] = useState<TabId>("mine");
  const shortCards = activeTab === "mine" ? myShorts : likedShorts;

  return (
    <section className="min-h-[calc(100vh-80px)] bg-white pb-[calc(104px+env(safe-area-inset-bottom))]">
      <div className="mx-auto max-w-[420px] space-y-7 px-5 py-6">
        <section className="flex flex-col items-center pt-1">
          <div className="relative">
            <div className="h-24 w-24 rounded-full bg-[linear-gradient(135deg,#4C47EE_0%,#B79AF2_100%)] p-[3px] shadow-[0_14px_28px_rgba(76,71,238,0.16)]">
              <div className="flex h-full w-full items-center justify-center rounded-full bg-[#d7c8bb]">
                <div className="h-12 w-12 border-[4px] border-[#e6dfd8] bg-[#f0eeea] shadow-inner" />
              </div>
            </div>
            <div className="absolute bottom-1 right-0 flex h-7 w-7 items-center justify-center rounded-full border-[3px] border-white bg-[#1c2237] text-[11px] font-extrabold text-white shadow-lg">
              Z
            </div>
          </div>

          <h2 className="mt-4 text-[30px] font-extrabold tracking-[-0.04em] text-[#1d2033]">
            김투자
          </h2>
          <p className="mt-1 text-[15px] font-medium text-[#7d8293]">
            @kim_invest
          </p>

          <Link
            to="/profile/edit"
            className="mt-5 inline-flex h-11 min-w-[124px] items-center justify-center rounded-full bg-[#e5e6ea] px-6 text-[13px] font-bold text-[#2a2d40] shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]"
          >
            프로필 편집
          </Link>
        </section>

        <section className="grid grid-cols-2 gap-3">
          <article className="rounded-[22px] border border-[#e2e3e8] bg-[#f7f7f8] px-6 py-5 text-center shadow-[0_10px_18px_rgba(40,42,59,0.04)]">
            <p className="text-[22px] font-extrabold tracking-[-0.03em] text-[#6b67ef]">
              1,200
            </p>
            <p className="mt-2 text-[12px] font-semibold text-[#8e92a1]">
              팔로워
            </p>
          </article>
          <article className="rounded-[22px] border border-[#e2e3e8] bg-[#f7f7f8] px-6 py-5 text-center shadow-[0_10px_18px_rgba(40,42,59,0.04)]">
            <p className="text-[22px] font-extrabold tracking-[-0.03em] text-[#1d2033]">
              345
            </p>
            <p className="mt-2 text-[12px] font-semibold text-[#8e92a1]">
              팔로잉
            </p>
          </article>
        </section>

        <section>
          <div className="rounded-[22px] bg-[linear-gradient(135deg,#A9DE71_0%,#8F9CF7_100%)] p-[1px] shadow-[0_16px_30px_rgba(118,125,190,0.10)]">
            <div className="rounded-[21px] bg-[linear-gradient(180deg,#fcfcfc_0%,#f3f4f7_100%)] px-5 py-4">
              <div className="flex items-center gap-2">
                <h3 className="text-[17px] font-extrabold tracking-[-0.03em] text-[#202336]">
                  Z맘대로
                </h3>
                <span className="rounded-full bg-[#dff1cb] px-2 py-1 text-[10px] font-bold text-[#88bc53]">
                  주계좌
                </span>
              </div>
              <p className="mt-3 text-[13px] font-medium text-[#8e92a1]">
                110-123-***789
              </p>
              <p className="mt-4 text-[20px] font-extrabold tracking-[-0.03em] text-[#1d2033]">
                ₩1,500,000
              </p>
            </div>
          </div>

          <div className="mt-3 flex justify-end gap-2">
            <Link
              to="/account/manage"
              className="inline-flex h-9 items-center justify-center rounded-full bg-[#ececf1] px-4 text-[12px] font-bold text-[#6e63da]"
            >
              계좌 관리
            </Link>
            <Link
              to="/transfer/select"
              className="inline-flex h-9 items-center justify-center rounded-full bg-[#ececf1] px-4 text-[12px] font-bold text-[#94c85f]"
            >
              이체 하기
            </Link>
          </div>
        </section>

        <section className="space-y-3">
          <h3 className="text-[22px] font-extrabold tracking-[-0.04em] text-[#1d2033]">
            투자 성향
          </h3>

          <article className="rounded-[22px] border border-[#d9ddf3] bg-[linear-gradient(180deg,#f4f5fb_0%,#eceef5_100%)] px-4 py-5 shadow-[0_12px_24px_rgba(76,71,238,0.05)]">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#6b67ef] shadow-sm">
                <span className="text-[14px] font-extrabold">↗</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="text-[17px] font-extrabold tracking-[-0.03em] text-[#2a2d40]">
                    성장주 매니아
                  </h4>
                </div>
                <p className="mt-3 text-[13px] leading-6 text-[#585d6d]">
                  최근 3개월 AI 분석 결과, 높은 수익률을 선호하는 적극적인
                  투자 성향을 보입니다.
                </p>
                <Link
                  to="/investment-test/result"
                  className="mt-4 inline-flex items-center text-[13px] font-bold text-[#6b67ef]"
                >
                  자세히 보기
                  <span className="ml-1 text-base">›</span>
                </Link>
              </div>
            </div>
          </article>
        </section>

        <section className="space-y-4">
          <div className="rounded-full bg-[#e6e7eb] p-1">
            <div className="grid grid-cols-2 gap-1">
              {shortTabs.map((tab) => {
                const isActive = tab.id === activeTab;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`h-10 rounded-full text-[13px] font-bold transition ${
                      isActive
                        ? "bg-white text-[#1d2033] shadow-[0_6px_16px_rgba(34,38,57,0.08)]"
                        : "text-[#7f8493]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {shortCards.map((card) => (
              <article
                key={card.id}
                className="relative aspect-[0.72] overflow-hidden rounded-[18px] shadow-[0_18px_24px_rgba(24,26,38,0.08)]"
              >
                {renderShortArt(card.kind)}
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0)_42%,rgba(0,0,0,0.24)_100%)]" />
                <div className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-1 text-[10px] font-medium text-white backdrop-blur-sm">
                  <span className="text-[9px]">▶</span>
                  {card.views}
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </section>
  );
};

export default ProfileHomePage;
