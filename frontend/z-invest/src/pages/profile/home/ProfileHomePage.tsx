import { useState } from "react";
import { Link } from "react-router-dom";
import bankAddressIcon from "@/shared/assets/icons/bank_address.svg";
import sendIcon from "@/shared/assets/icons/Send.svg";
import { useProfileHomeData } from "@/pages/profile/home/model/useProfileHomeData";
import FeedCard from "@/shared/ui/feed-card/FeedCard";

type TabId = "mine" | "liked";

const shortTabs: { id: TabId; label: string }[] = [
  { id: "mine", label: "내 숏폼" },
  { id: "liked", label: "좋아요한 영상" },
];

const ProfileHomePage = () => {
  const [activeTab, setActiveTab] = useState<TabId>("mine");
  const {
    profile,
    profileLoading,
    profileError,
    reloadProfile,
    myShortforms,
    myShortformsLoading,
    myShortformsError,
    myShortformsHasMore,
    myShortformsInitialized,
    reloadMyShortforms,
  } = useProfileHomeData(activeTab);

  const primaryAccount = profile?.primaryAccount ?? null;
  const showLinkedAccountCard = Boolean(
    profile?.financialLinked && primaryAccount,
  );
  const profileName = profile?.name ?? (profileLoading ? "프로필 불러오는 중" : "프로필");
  const profileHandle = profile?.handle ?? "@-";
  const followerCount = profile?.followerCountText ?? "-";
  const followingCount = profile?.followingCountText ?? "-";

  return (
    <section className="min-h-[calc(100vh-80px)] bg-white pb-[calc(104px+env(safe-area-inset-bottom))]">
      <div className="mx-auto max-w-[420px] space-y-7 px-5 py-6">
        <section className="flex flex-col items-center pt-1">
          <div className="relative">
            <div className="block rounded-full" aria-label="프로필 사진">
              <div className="h-24 w-24 rounded-full bg-[linear-gradient(135deg,#4C47EE_0%,#B79AF2_100%)] p-[3px] shadow-[0_14px_28px_rgba(76,71,238,0.16)]">
                <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[#d7c8bb]">
                  {profile?.profileImageUrl ? (
                    <img
                      src={profile.profileImageUrl}
                      alt="프로필 사진"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="h-12 w-12 border-[4px] border-[#e6dfd8] bg-[#f0eeea] shadow-inner" />
                  )}
                </div>
              </div>
            </div>
            {/* <div className="absolute bottom-1 right-0 flex h-7 w-7 items-center justify-center rounded-full border-[3px] border-white bg-[#1c2237] text-[11px] font-extrabold text-white shadow-lg">
              Z
            </div> */}
          </div>

          <h2 className="mt-4 text-[30px] font-semibold tracking-[-0.04em] text-[#1d2033]">
            {profileName}
          </h2>
          <p className="mt-0 text-[15px] font-medium text-[#7d8293]">
            {profileHandle}
          </p>

          <Link
            to="/profile/edit"
            className="mt-5 inline-flex h-10 min-w-[124px] items-center justify-center rounded-full bg-gray-100 px-6 text-[13px] font-bold text-[#2a2d40] shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]"
          >
            프로필 편집
          </Link>

          {profileError ? (
            <div className="mt-3 flex items-center gap-2 text-[12px] font-medium text-[#de5b5b]">
              <span>프로필 정보를 불러오지 못했어요.</span>
              <button
                type="button"
                onClick={() => void reloadProfile()}
                className="rounded-full bg-[#fff1f1] px-3 py-1 text-[#c74646]"
              >
                다시 시도
              </button>
            </div>
          ) : null}
        </section>

        <section className="grid grid-cols-2 gap-3">
          <article className="rounded-[22px] border border-[#e2e3e8] bg-white px-6 py-4 text-center shadow-[0_10px_18px_rgba(40,42,59,0.04)]">
            <p className="text-[22px] font-extrabold tracking-[-0.03em] text-primary">
              {followerCount}
            </p>
            <p className="mt-2 text-[12px] font-semibold text-[#8e92a1]">
              팔로워
            </p>
          </article>
          <article className="rounded-[22px] border border-[#e2e3e8] bg-white px-6 py-4 text-center shadow-[0_10px_18px_rgba(40,42,59,0.04)]">
            <p className="text-[22px] font-extrabold tracking-[-0.03em] text-[#1d2033]">
              {followingCount}
            </p>
            <p className="mt-2 text-[12px] font-semibold text-[#8e92a1]">
              팔로잉
            </p>
          </article>
        </section>

        <section>
          {showLinkedAccountCard ? (
            <div className="rounded-[22px] bg-[linear-gradient(135deg,#A9DE71_0%,#8F9CF7_100%)] p-[1px] shadow-[0_16px_30px_rgba(118,125,190,0.10)]">
              <div className="rounded-[21px] bg-[linear-gradient(135deg,#f6fbef_0%,#f2f7f3_40%,#eef2ff_100%)] px-5 py-4">
                <div className="flex items-center gap-2">
                  <h3 className="text-[17px] font-bold tracking-[-0.03em] text-[#202336]">
                    {primaryAccount?.accountName}
                  </h3>
                  <span className="rounded-full bg-secondary-2/30 px-2 py-1 text-[10px] font-bold text-secondary">
                    {primaryAccount?.accountType}
                  </span>
                </div>
                <p className="mt-3 text-[13px] font-medium text-[#8e92a1]">
                  {primaryAccount?.maskedAccountNo}
                </p>
                <p className="mt-2 text-[12px] font-semibold text-[#7f8493]">
                  {profile?.financialLinkedLabel}
                </p>
                <p className="mt-4 text-[20px] font-extrabold tracking-[-0.03em] text-[#1d2033]">
                  {primaryAccount?.balanceText}
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-[22px] border border-[#e2e3e8] bg-[#f8f9fb] px-5 py-4 shadow-[0_10px_18px_rgba(40,42,59,0.04)]">
              <div className="flex items-center gap-2">
                <h3 className="text-[17px] font-bold tracking-[-0.03em] text-[#202336]">
                  대표 계좌
                </h3>
                <span className="rounded-full bg-[#eceff6] px-2 py-1 text-[10px] font-bold text-[#7d8293]">
                  {profile?.financialLinkedLabel ?? "확인 필요"}
                </span>
              </div>
              <p className="mt-3 text-[13px] leading-6 text-[#6b7280]">
                {profileLoading
                  ? "계좌 정보를 불러오는 중입니다."
                  : "연결된 대표 계좌가 없거나 금융 연동이 완료되지 않았습니다."}
              </p>
            </div>
          )}

          <div className="mt-3 flex justify-end gap-2">
            <Link
              to="/account/manage"
              className="flex h-7 items-center gap-1 rounded-full bg-[#F3F1FF] px-3 text-xs font-medium text-primary"
            >
              <img
                src={bankAddressIcon}
                alt=""
                aria-hidden="true"
                className="h-3.5 w-3.5 object-contain"
              />
              계좌 관리
            </Link>
            {showLinkedAccountCard ? (
              <Link
                to="/transfer/select"
                className="flex h-7 items-center gap-1 rounded-full bg-[#F4FAEA] px-3 text-xs font-medium text-secondary"
              >
                <img
                  src={sendIcon}
                  alt=""
                  aria-hidden="true"
                  className="h-3.5 w-3.5 object-contain"
                />
                이체 하기
              </Link>
            ) : null}
          </div>
        </section>

        <section className="space-y-3">
          <h3 className="text-[20px] font-bold tracking-[-0.04em] text-[#1d2033]">
            투자 성향
          </h3>

          {/* TODO: 투자 성향 전용 API 필요 여부 확인 */}
          <article className="rounded-[22px] bg-[linear-gradient(135deg,#f6fbef_0%,#f2f7f3_40%,#eef2ff_100%)] px-4 py-5 shadow-[0_12px_24px_rgba(76,71,238,0.05)]">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#6b67ef] shadow-sm">
                <span className="text-[14px] font-extrabold">?</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="text-[17px] font-extrabold tracking-[-0.03em] text-[#2a2d40]">
                    투자 성향 정보 준비 중
                  </h4>
                </div>
                <p className="mt-3 text-[13px] leading-6 text-[#585d6d]">
                  현재 프로필 응답에는 투자 성향 카드에 직접 매핑할 수 있는
                  필드가 없습니다. 전용 API 확인 전까지는 안내 문구만 표시합니다.
                </p>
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

          {activeTab === "mine" ? (
            <>
              {myShortformsLoading ? (
                <div className="grid grid-cols-2 gap-4">
                  {Array.from({ length: 4 }).map((_, index) => (
                    <div
                      key={index}
                      className="aspect-[9/16] animate-pulse rounded-2xl bg-[#edf0f6]"
                    />
                  ))}
                </div>
              ) : null}

              {!myShortformsLoading && myShortformsError ? (
                <article className="rounded-[22px] border border-[#f1d4d4] bg-[#fff7f7] px-5 py-4 text-center">
                  <p className="text-[14px] font-semibold text-[#bf4d4d]">
                    숏폼 목록을 불러오지 못했어요.
                  </p>
                  <p className="mt-2 text-[12px] leading-5 text-[#8f6161]">
                    {myShortformsError}
                  </p>
                  <button
                    type="button"
                    onClick={() => void reloadMyShortforms()}
                    className="mt-4 rounded-full bg-white px-4 py-2 text-[12px] font-bold text-[#bf4d4d]"
                  >
                    다시 시도
                  </button>
                </article>
              ) : null}

              {!myShortformsLoading &&
              !myShortformsError &&
              myShortformsInitialized &&
              myShortforms.length === 0 ? (
                <article className="rounded-[22px] border border-[#e2e3e8] bg-[#f8f9fb] px-5 py-6 text-center">
                  <p className="text-[14px] font-semibold text-[#4a4f63]">
                    아직 등록한 숏폼이 없습니다.
                  </p>
                </article>
              ) : null}

              {!myShortformsLoading &&
              !myShortformsError &&
              myShortforms.length > 0 ? (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    {myShortforms.map((card) => (
                      <FeedCard
                        key={card.id}
                        thumbnail={card.thumbnail}
                        views={card.viewsText}
                      />
                    ))}
                  </div>
                  {myShortformsHasMore ? (
                    <p className="text-center text-[12px] font-medium text-[#8e92a1]">
                      더 많은 숏폼은 다음 커서 페이지에서 이어서 조회할 수 있습니다.
                    </p>
                  ) : null}
                </>
              ) : null}
            </>
          ) : (
            <>
              {/* TODO: 좋아요한 숏폼 조회 API 연결 필요 */}
              <article className="rounded-[22px] border border-[#e2e3e8] bg-[#f8f9fb] px-5 py-6 text-center">
                <p className="text-[14px] font-semibold text-[#4a4f63]">
                  좋아요한 영상 탭은 준비 중입니다.
                </p>
                <p className="mt-2 text-[12px] leading-5 text-[#8e92a1]">
                  좋아요한 숏폼 조회 API가 확인되면 이 탭과 연결합니다.
                </p>
              </article>
            </>
          )}
        </section>
      </div>
    </section>
  );
};

export default ProfileHomePage;
