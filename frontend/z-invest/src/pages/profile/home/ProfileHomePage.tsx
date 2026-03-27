import { useEffect, useRef, useState, type TouchEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import bankAddressIcon from "@/shared/assets/icons/bank_address.svg";
import sendIcon from "@/shared/assets/icons/Send.svg";
import { useProfileHomeData } from "@/pages/profile/home/model/useProfileHomeData";
import { deleteShortform } from "@/shared/api/shortform";
import {
  getProfileImagePresignedUrl,
  updateMyProfile,
} from "@/shared/api/profile";
import FeedCard from "@/shared/ui/feed-card/FeedCard";

type TabId = "mine" | "liked";

const shortTabs: { id: TabId; label: string }[] = [
  { id: "mine", label: "내 숏폼" },
  { id: "liked", label: "좋아요한 영상" },
];

const ACCOUNT_CARD_SWIPE_THRESHOLD = 50;

const ACCOUNT_CARD_THEMES = {
  primary: {
    outerClass:
      "rounded-[22px] bg-[linear-gradient(135deg,#A9DE71_0%,#8F9CF7_100%)]",
    innerClass:
      "rounded-[21px] bg-[linear-gradient(135deg,#f6fbef_0%,#f2f7f3_40%,#eef2ff_100%)]",
    sectionClass: "text-[12px] font-semibold text-[#798090]",
    titleClass: "text-[#202336]",
    badgeClass:
      "shrink-0 rounded-full bg-secondary-2/30 px-2.5 py-1 text-[10px] font-bold text-secondary",
    numberClass: "text-[#8e92a1]",
    detailClass: "text-[#7f8493]",
    captionClass: "text-[#7f8493]",
    valueClass: "text-[#1d2033]",
  },
  investment: {
    outerClass:
      "rounded-[22px] bg-[linear-gradient(135deg,#202D55_0%,#5064F8_100%)]",
    innerClass:
      "rounded-[21px] bg-[linear-gradient(145deg,#1d2440_0%,#29365e_55%,#4256de_100%)]",
    sectionClass: "text-[12px] font-semibold text-white/65",
    titleClass: "text-white",
    badgeClass:
      "shrink-0 rounded-full bg-white/12 px-2.5 py-1 text-[10px] font-bold text-white",
    numberClass: "text-white/82",
    detailClass: "text-white/60",
    captionClass: "text-white/55",
    valueClass: "text-white",
  },
} as const;

const ProfileHomePage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabId>("mine");
  const [currentAccountIndex, setCurrentAccountIndex] = useState(0);
  const [accountTouchStartX, setAccountTouchStartX] = useState<number | null>(
    null,
  );
  const [hiddenMyShortformIds, setHiddenMyShortformIds] = useState<string[]>(
    [],
  );
  const [deletingShortformIds, setDeletingShortformIds] = useState<string[]>(
    [],
  );
  const [shortformActionError, setShortformActionError] = useState("");
  const [isAccountTransitioning, setIsAccountTransitioning] = useState(false);
  const [badgeTingle, setBadgeTingle] = useState(false);
  const [benefitBtnTingle, setBenefitBtnTingle] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const profileImageInputRef = useRef<HTMLInputElement>(null);
  const {
    profile,
    profileLoading,
    profileError,
    investmentPropensity,
    investmentPropensityLoading,
    investmentPropensityInitialized,
    myShortforms,
    myShortformsLoading,
    myShortformsError,
    myShortformsHasMore,
    myShortformsInitialized,
    likedShortforms,
    likedShortformsLoading,
    likedShortformsError,
    likedShortformsHasMore,
    likedShortformsInitialized,
  } = useProfileHomeData(activeTab);

  const accountCards = profile?.accountCards ?? [];
  const showLinkedAccountCard = accountCards.length > 0;
  const hasTransferableAccount = profile?.hasTransferableAccount ?? false;
  const currentAccountCard = accountCards[currentAccountIndex] ?? null;
  const currentAccountTheme = currentAccountCard
    ? ACCOUNT_CARD_THEMES[currentAccountCard.kind]
    : null;
  const currentAccountDetailPath = currentAccountCard
    ? currentAccountCard.kind === "primary"
      ? "/transfer/history"
      : "/portfolio"
    : "/account/manage";
  const accountManagementPath = currentAccountCard
    ? `/account/manage/${currentAccountCard.id}`
    : "/account/manage";
  const profileName =
    profile?.name ?? (profileLoading ? "프로필 불러오는 중" : "프로필");
  const profileHandle = profile?.handle ?? "@-";
  const followerCount = profile?.followerCountText ?? "-";
  const followingCount = profile?.followingCountText ?? "-";
  const visibleMyShortforms = myShortforms.filter(
    (card) => !hiddenMyShortformIds.includes(card.id),
  );
  const activeShortforms =
    activeTab === "mine" ? visibleMyShortforms : likedShortforms;
  const activeShortformsLoading =
    activeTab === "mine" ? myShortformsLoading : likedShortformsLoading;
  const activeShortformsError =
    activeTab === "mine" ? myShortformsError : likedShortformsError;
  const activeShortformsHasMore =
    activeTab === "mine" ? myShortformsHasMore : likedShortformsHasMore;
  const activeShortformsInitialized =
    activeTab === "mine" ? myShortformsInitialized : likedShortformsInitialized;
  const shortformsErrorTitle =
    activeTab === "mine"
      ? "내 영상 목록을 불러오지 못했어요."
      : "좋아요한 영상을 불러오지 못했어요.";
  const emptyShortformsMessage =
    activeTab === "mine"
      ? "아직 등록한 영상이 없어요."
      : "좋아요한 영상이 없어요.";
  const hasMoreShortformsMessage =
    activeTab === "mine"
      ? "더 많은 영상이 다음 페이지에 남아 있어요."
      : "좋아요한 영상이 더 있어 다음 페이지에도 결과가 남아 있어요.";

  const investmentPropensityItems = investmentPropensity
    ? [
        { label: "위험 선호", value: investmentPropensity.riskPreference },
        { label: "장기 투자", value: investmentPropensity.longTermInvestment },
        { label: "기술 친화", value: investmentPropensity.techAffinity },
        { label: "배당 선호", value: investmentPropensity.dividendPreference },
        { label: "시장 민감", value: investmentPropensity.marketSensitivity },
        { label: "사회 기여", value: investmentPropensity.socialContribution },
      ]
    : [];

  useEffect(() => {
    if (accountCards.length === 0) return;
    if (
      currentAccountIndex >= accountCards.length &&
      currentAccountIndex !== 0
    ) {
      setTimeout(() => setCurrentAccountIndex(0), 0);
    }
  }, [accountCards.length, currentAccountIndex]);

  useEffect(() => {
    setHiddenMyShortformIds([]);
    setDeletingShortformIds([]);
    setShortformActionError("");
  }, [myShortforms]);

  const moveToAccountCard = (nextIndex: number) => {
    if (
      isAccountTransitioning ||
      nextIndex === currentAccountIndex ||
      nextIndex < 0 ||
      nextIndex >= accountCards.length
    ) {
      return;
    }

    setIsAccountTransitioning(true);

    window.setTimeout(() => {
      setCurrentAccountIndex(nextIndex);
      setIsAccountTransitioning(false);
    }, 150);
  };

  const handleAccountTouchStart = (event: TouchEvent<HTMLElement>) => {
    setAccountTouchStartX(event.targetTouches[0].clientX);
  };

  const handleAccountTouchEnd = (event: TouchEvent<HTMLElement>) => {
    if (accountTouchStartX === null) {
      return;
    }

    const touchEndX = event.changedTouches[0].clientX;
    const distance = accountTouchStartX - touchEndX;

    setAccountTouchStartX(null);

    if (distance > ACCOUNT_CARD_SWIPE_THRESHOLD) {
      moveToAccountCard(currentAccountIndex + 1);
      return;
    }

    if (distance < -ACCOUNT_CARD_SWIPE_THRESHOLD) {
      moveToAccountCard(currentAccountIndex - 1);
    }
  };

  const handleBadgeClick = () => {
    if (badgeTingle) return;
    setBadgeTingle(true);
    setTimeout(() => setBadgeTingle(false), 600);
  };

  const handleBenefitBtnClick = () => {
    if (benefitBtnTingle) return;
    setBenefitBtnTingle(true);
    setTimeout(() => setBenefitBtnTingle(false), 500);
  };

  const handleShortformClick = (
    shortformId: string,
    initialFeedTab?: "RECOMMEND" | "FOLLOWING" | "OFFICIAL",
  ) => {
    navigate("/feed", {
      state: {
        initialShortformId: shortformId,
        initialFeedTab: initialFeedTab ?? "RECOMMEND",
      },
    });
  };

  const handleProfileImageClick = () => {
    profileImageInputRef.current?.click();
  };

  const handleProfileImageChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file || isUploadingImage) return;
    event.target.value = "";

    setIsUploadingImage(true);
    try {
      const contentType = file.type || "image/jpeg";
      const presignRes = await getProfileImagePresignedUrl(file.name, contentType);
      const { presignedPutUrl, s3Key } = presignRes.data;
      await fetch(presignedPutUrl, {
        method: "PUT",
        headers: { "Content-Type": contentType },
        body: file,
      });
      await updateMyProfile({
        name: profile?.name ?? "",
        profileImageKey: s3Key,
        profilePublic: profile?.profilePublic ?? true,
      });
      window.location.reload();
    } catch (e) {
      console.error("프로필 사진 변경 실패", e);
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleDeleteShortform = async (shortformId: string) => {
    const confirmed = window.confirm("이 숏폼을 삭제할까요?");
    if (!confirmed) {
      return;
    }

    try {
      setShortformActionError("");
      setDeletingShortformIds((prev) => [...prev, shortformId]);
      await deleteShortform(shortformId);
      setHiddenMyShortformIds((prev) => [...prev, shortformId]);
    } catch (error) {
      console.error(error);
      setShortformActionError(
        "숏폼을 삭제하지 못했어요. 잠시 후 다시 시도해 주세요.",
      );
    } finally {
      setDeletingShortformIds((prev) =>
        prev.filter((currentId) => currentId !== shortformId),
      );
    }
  };

  return (
    <section className="min-h-[calc(100vh-80px)] bg-white">
      <div className="mx-auto max-w-[420px] space-y-7 px-5 py-6">
        <section className="flex flex-col items-center pt-1">
          <div className="relative">
            <button
              type="button"
              onClick={handleProfileImageClick}
              disabled={isUploadingImage}
              className="block rounded-full focus:outline-none disabled:opacity-60"
              aria-label="프로필 사진 변경"
            >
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
              <span className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-[16px] text-white shadow-md">
                +
              </span>
            </button>
            <input
              ref={profileImageInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleProfileImageChange}
            />

            {/* 수수료 무료 혜택 뱃지 */}
            {profile && profile.feeDiscountCount > 0 && (
              <motion.button
                type="button"
                onClick={handleBadgeClick}
                title={`수수료 무료 거래 ${profile.feeDiscountCount}회 남음`}
                className="absolute -top-2 -right-2 flex min-w-[28px] items-center justify-center gap-0.5 rounded-full bg-[linear-gradient(135deg,#FFD700,#FF8C00)] px-2 py-1 text-[11px] font-extrabold text-white border-2 border-white overflow-hidden"
                whileTap={{ scale: 0.82 }}
                animate={
                  badgeTingle
                    ? {
                        scale: [1, 1.22, 0.92, 1.08, 1],
                        boxShadow: [
                          "0 4px 10px rgba(255,140,0,0.5)",
                          "0 0 0 5px rgba(255,215,0,0.5), 0 0 18px rgba(255,200,0,0.8)",
                          "0 0 0 10px rgba(255,215,0,0.15), 0 0 28px rgba(255,200,0,0.3)",
                          "0 4px 10px rgba(255,140,0,0.5)",
                        ],
                      }
                    : { scale: 1, boxShadow: "0 4px 10px rgba(255,140,0,0.5)" }
                }
                transition={{ duration: 0.55, ease: "easeOut" }}
              >
                <motion.span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 -skew-x-12 rounded-full bg-[linear-gradient(105deg,transparent_30%,rgba(255,255,255,0.7)_50%,transparent_70%)]"
                  initial={{ x: "-150%" }}
                  animate={badgeTingle ? { x: "250%" } : { x: "-150%" }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                />
                <span className="relative text-[10px]">🏷️</span>
                <span className="relative">{profile.feeDiscountCount}</span>
              </motion.button>
            )}
          </div>

          <h2 className="mt-4 text-[30px] font-semibold tracking-[-0.04em] text-[#1d2033]">
            {profileName}
          </h2>
          <p className="mt-0 text-[15px] font-medium text-[#7d8293]">
            {profileHandle}
          </p>

          <div className="mt-5 flex items-center gap-2">
            <Link
              to="/profile/edit"
              className="inline-flex h-10 min-w-[124px] items-center justify-center rounded-full bg-gray-100 px-6 text-[13px] font-bold text-[#2a2d40] shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]"
            >
              프로필 편집
            </Link>
            {/* 수수료 혜택 요약 버튼 */}
            {profile && profile.feeDiscountCount > 0 && (
              <motion.button
                type="button"
                onClick={handleBenefitBtnClick}
                className="relative inline-flex h-10 items-center justify-center rounded-full bg-[linear-gradient(135deg,#FFF3CD,#FFE085)] px-4 text-[13px] font-bold text-[#7a5000] border border-[#FFD700]/50 overflow-hidden"
                whileTap={{ scale: 0.93 }}
                animate={
                  benefitBtnTingle
                    ? {
                        scale: [1, 1.07, 0.97, 1.03, 1],
                        boxShadow: [
                          "0 1px 3px rgba(255,200,0,0.2)",
                          "0 0 0 4px rgba(255,215,0,0.4), 0 0 14px rgba(255,200,0,0.7)",
                          "0 0 0 8px rgba(255,215,0,0.1), 0 0 22px rgba(255,200,0,0.25)",
                          "0 1px 3px rgba(255,200,0,0.2)",
                        ],
                      }
                    : { scale: 1, boxShadow: "0 1px 3px rgba(255,200,0,0.2)" }
                }
                transition={{ duration: 0.45, ease: "easeOut" }}
              >
                <motion.span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 -skew-x-12 bg-[linear-gradient(105deg,transparent_30%,rgba(255,255,255,0.65)_50%,transparent_70%)]"
                  initial={{ x: "-150%" }}
                  animate={benefitBtnTingle ? { x: "250%" } : { x: "-150%" }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                />
                <span className="relative flex flex-col items-center leading-tight">
                  <span className="text-[9px] font-semibold text-[#a06800]">거래수수료</span>
                  <span className="text-[13px]">무료 {profile.feeDiscountCount}회</span>
                </span>
              </motion.button>
            )}
          </div>

          {profileError ? (
            <div className="mt-3 flex items-center gap-2 text-[12px] font-medium text-[#de5b5b]">
              <span>프로필 정보를 불러오지 못했어요.</span>
              <button
                type="button"
                className="rounded-full bg-[#fff1f1] px-3 py-1 text-[#c74646] opacity-50 cursor-not-allowed"
                disabled
                aria-disabled="true"
              >
                다시 시도 (일시적으로 비활성화)
              </button>
            </div>
          ) : null}
        </section>

        <section className="grid grid-cols-2 gap-3">
          <Link
            to={`/profile/follows?tab=followers${profile?.appUserId ? `&appUserId=${profile.appUserId}` : ""}`}
            className="rounded-[22px] border border-[#e2e3e8] bg-white px-6 py-4 text-center shadow-[0_10px_18px_rgba(40,42,59,0.04)]"
          >
            <p className="text-[22px] font-extrabold tracking-[-0.03em] text-primary">
              {followerCount}
            </p>
            <p className="mt-2 text-[12px] font-semibold text-[#8e92a1]">
              팔로워
            </p>
          </Link>
          <Link
            to={`/profile/follows?tab=followings${profile?.appUserId ? `&appUserId=${profile.appUserId}` : ""}`}
            className="rounded-[22px] border border-[#e2e3e8] bg-white px-6 py-4 text-center shadow-[0_10px_18px_rgba(40,42,59,0.04)]"
          >
            <p className="text-[22px] font-extrabold tracking-[-0.03em] text-[#1d2033]">
              {followingCount}
            </p>
            <p className="mt-2 text-[12px] font-semibold text-[#8e92a1]">
              팔로잉
            </p>
          </Link>
        </section>

        <section>
          {showLinkedAccountCard &&
          currentAccountCard &&
          currentAccountTheme ? (
            <>
              <Link
                to={currentAccountDetailPath}
                className="block"
                style={{ textDecoration: "none" }}
                onTouchStart={handleAccountTouchStart}
                onTouchEnd={handleAccountTouchEnd}
                aria-label="이 계좌의 이체내역 보기"
              >
                <section
                  className="rounded-[26px] transition-all duration-300"
                  style={{
                    opacity: isAccountTransitioning ? 0.5 : 1,
                    transform: isAccountTransitioning
                      ? "translateX(8px)"
                      : "translateX(0)",
                  }}
                >
                  <div
                    className={`${currentAccountTheme.outerClass} p-[1px] shadow-[0_16px_30px_rgba(118,125,190,0.12)]`}
                  >
                    <div
                      className={`relative overflow-hidden ${currentAccountTheme.innerClass} px-5 py-5`}
                    >
                      <>
                        <div
                          aria-hidden="true"
                          className="absolute right-[-24px] top-[-26px] h-28 w-28 rounded-full bg-white/60 blur-2xl"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute bottom-[-24px] right-[26px] h-24 w-24 rounded-full bg-[#dce9cb]/60 blur-xl"
                        />
                      </>

                      <div className="relative flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p className={currentAccountTheme.sectionClass}>
                            {currentAccountCard.sectionLabel}
                          </p>
                          <h3
                            className={`mt-2 truncate text-[18px] font-bold tracking-[-0.03em] ${currentAccountTheme.titleClass}`}
                          >
                            {currentAccountCard.accountName}
                          </h3>
                        </div>
                        <span className={currentAccountTheme.badgeClass}>
                          {currentAccountCard.badgeLabel}
                        </span>
                      </div>

                      <p
                        className={`text-gray-400 relative mt-6 text-[13px] font-medium ${currentAccountTheme.numberClass}`}
                      >
                        {currentAccountCard.accountNumberText}
                      </p>
                      <p
                        className={`relative mt-2 text-[12px] font-semibold ${currentAccountTheme.detailClass}`}
                      >
                        {currentAccountCard.detailText}
                      </p>

                      <div className="relative mt-5">
                        <p
                          className={`text-[11px] font-bold tracking-[0.04em] ${currentAccountTheme.captionClass}`}
                        >
                          {currentAccountCard.valueCaption}
                        </p>
                        <p
                          className={`mt-1 text-[20px] font-extrabold tracking-[-0.03em] ${currentAccountTheme.valueClass}`}
                        >
                          {currentAccountCard.valueText}
                        </p>
                      </div>
                    </div>
                  </div>
                </section>
              </Link>

              {accountCards.length > 1 ? (
                <div className="mt-4 flex justify-center gap-2">
                  {accountCards.map((card, index) => (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => moveToAccountCard(index)}
                      className={`transition-all duration-300 ${
                        index === currentAccountIndex
                          ? "h-2 w-6 rounded-full bg-primary"
                          : "h-2 w-2 rounded-full bg-[#D1D5E0] hover:bg-[#B4B9CC]"
                      }`}
                      aria-label={`${card.sectionLabel} ??`}
                    />
                  ))}
                </div>
              ) : null}
            </>
          ) : (
            <div className="rounded-[22px] border border-[#e2e3e8] bg-[#f8f9fb] px-5 py-4 shadow-[0_10px_18px_rgba(40,42,59,0.04)]">
              <div className="flex items-center gap-2">
                <h3 className="text-[17px] font-bold tracking-[-0.03em] text-[#202336]">
                  내 계좌
                </h3>
                <span className="rounded-full bg-[#eceff6] px-2 py-1 text-[10px] font-bold text-[#7d8293]">
                  {profile?.financialLinkedLabel ?? "확인 필요"}
                </span>
              </div>
              <p className="mt-3 text-[13px] leading-6 text-[#6b7280]">
                {profileLoading
                  ? "계좌 정보를 불러오는 중입니다."
                  : "연결된 계좌 정보가 없거나 금융 연동이 완료되지 않았습니다."}
              </p>
            </div>
          )}

          <div className="mt-3 flex justify-end gap-2">
            <Link
              to={accountManagementPath}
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
            {hasTransferableAccount ? (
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

          {investmentPropensityLoading ? (
            <div className="h-[84px] animate-pulse rounded-[22px] bg-[#edf0f6]" />
          ) : investmentPropensityInitialized && investmentPropensity ? (
            <Link to="/investment-test/result" style={{ textDecoration: "none" }}>
              <article className="rounded-[22px] bg-[linear-gradient(135deg,#f6fbef_0%,#f2f7f3_40%,#eef2ff_100%)] px-4 py-5 shadow-[0_12px_24px_rgba(76,71,238,0.05)]">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#7D7BEF,#8D92FF)] shadow-sm">
                    <span className="text-[13px] font-extrabold text-white">✦</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-[17px] font-extrabold tracking-[-0.03em] text-[#2a2d40]">
                      {investmentPropensity.personaName}
                    </h4>
                    <p className="mt-1.5 text-[13px] leading-6 text-[#585d6d]">
                      {investmentPropensity.personaDescription}
                    </p>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {investmentPropensityItems.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-2xl bg-white/75 px-3 py-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[12px] font-semibold text-[#667085]">
                          {item.label}
                        </span>
                        <span className="text-[12px] font-extrabold text-[#2a2d40]">
                          {Math.round(item.value * 100)}%
                        </span>
                      </div>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#E5E7F3]">
                        <div
                          className="h-full rounded-full bg-[linear-gradient(90deg,#7D7BEF_0%,#2DC98E_100%)]"
                          style={{
                            width: `${Math.max(0, Math.min(100, Math.round(item.value * 100)))}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            </Link>
          ) : (
            <Link to="/investment-test" style={{ textDecoration: "none" }}>
              <article className="rounded-[22px] border border-[#e2e3e8] bg-[#f8f9fb] px-4 py-5 shadow-[0_10px_18px_rgba(40,42,59,0.04)]">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#6b67ef] shadow-sm">
                    <span className="text-[14px] font-extrabold">?</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-[17px] font-extrabold tracking-[-0.03em] text-[#2a2d40]">
                      투자 성향 테스트
                    </h4>
                    <p className="mt-1.5 text-[13px] leading-6 text-[#585d6d]">
                      아직 투자 성향 테스트를 완료하지 않았어요. 테스트를 통해 나만의 투자 페르소나를 확인해 보세요.
                    </p>
                  </div>
                </div>
              </article>
            </Link>
          )}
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

          <>
            {!activeShortformsLoading &&
            activeTab === "mine" &&
            shortformActionError ? (
              <article className="rounded-[22px] border border-[#f1d4d4] bg-[#fff7f7] px-5 py-4 text-center">
                <p className="text-[14px] font-semibold text-[#bf4d4d]">
                  숏폼 삭제에 실패했어요.
                </p>
                <p className="mt-2 text-[12px] leading-5 text-[#8f6161]">
                  {shortformActionError}
                </p>
              </article>
            ) : null}

            {activeShortformsLoading ? (
              <div className="grid grid-cols-2 gap-4">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={index}
                    className="aspect-[9/16] animate-pulse rounded-2xl bg-[#edf0f6]"
                  />
                ))}
              </div>
            ) : null}

            {!activeShortformsLoading && activeShortformsError ? (
              <article className="rounded-[22px] border border-[#f1d4d4] bg-[#fff7f7] px-5 py-4 text-center">
                <p className="text-[14px] font-semibold text-[#bf4d4d]">
                  {shortformsErrorTitle}
                </p>
                <p className="mt-2 text-[12px] leading-5 text-[#8f6161]">
                  {activeShortformsError}
                </p>
                <button
                  type="button"
                  className="mt-4 rounded-full bg-white px-4 py-2 text-[12px] font-bold text-[#bf4d4d] opacity-50 cursor-not-allowed"
                  disabled
                  aria-disabled="true"
                >
                  다시 시도 (일시적으로 비활성화)
                </button>
              </article>
            ) : null}

            {!activeShortformsLoading &&
            !activeShortformsError &&
            activeShortformsInitialized &&
            activeShortforms.length === 0 ? (
              <article className="rounded-[22px] border border-[#e2e3e8] bg-[#f8f9fb] px-5 py-6 text-center">
                <p className="text-[14px] font-semibold text-[#4a4f63]">
                  {emptyShortformsMessage}
                </p>
              </article>
            ) : null}

            {!activeShortformsLoading &&
            !activeShortformsError &&
            activeShortforms.length > 0 ? (
              <>
                <div className="grid grid-cols-2 gap-4">
                  {activeShortforms.map((card) => (
                    <div key={card.id} className="relative">
                      <button
                        type="button"
                        onClick={() =>
                          handleShortformClick(card.id, card.feedType)
                        }
                        className="block w-full text-left transition-transform active:scale-[0.98]"
                        aria-label={`${card.title ?? "??"} ??`}
                      >
                        <FeedCard
                          thumbnail={card.thumbnail}
                          title={card.title}
                          views={card.viewsText}
                        />
                      </button>

                      {activeTab === "mine" ? (
                        <div className="absolute right-1 top-1 z-10">
                          <button
                            type="button"
                            aria-label="숏폼 삭제"
                            className="flex h-9 w-9 items-center justify-center text-[22px] font-bold leading-none text-[#ff4d4f] transition hover:scale-105 hover:text-[#ff1f23] active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
                            disabled={deletingShortformIds.includes(card.id)}
                            onClick={(event) => {
                              event.stopPropagation();
                              void handleDeleteShortform(card.id);
                            }}
                          >
                            <span aria-hidden="true">×</span>
                          </button>
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
                {activeShortformsHasMore ? (
                  <p className="text-center text-[12px] font-medium text-[#8e92a1]">
                    {hasMoreShortformsMessage}
                  </p>
                ) : null}
              </>
            ) : null}
          </>
        </section>
      </div>
    </section>
  );
};

export default ProfileHomePage;
