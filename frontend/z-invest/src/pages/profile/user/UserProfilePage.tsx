import { isAxiosError } from "axios";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import type { ShortformProfileItemResponse } from "@/entities/shortform/model/shortform";
import {
  getPublicPortfolioDashboard,
  getPublicPortfolioSummary,
  type PortfolioDashboardResponse,
  type PortfolioSummaryResponse,
} from "@/shared/api/portfolio";
import {
  followUser,
  getPublicProfile,
  unfollowUser,
  type ProfileResponse,
} from "@/shared/api/profile";
import { fetchUserProfileShortforms } from "@/shared/api/shortform";
import FeedCard from "@/shared/ui/feed-card/FeedCard";

type TabId = "feed" | "portfolio";

type UserProfileShortformCard = {
  id: string;
  thumbnail: string | null;
  title: string | null;
  viewsText: string;
};

const PUBLIC_PROFILE_SHORTFORM_PAGE_SIZE = 12;
const profileNumberFormatter = new Intl.NumberFormat("ko-KR");

function parseAppUserId(value: string | null): number | null {
  if (!value) return null;

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function formatCount(value: number) {
  return profileNumberFormatter.format(value);
}

function mapShortformCard(
  item: ShortformProfileItemResponse,
): UserProfileShortformCard {
  return {
    id: item.shortformId,
    thumbnail: item.thumbnailUrl || null,
    title: item.title || null,
    viewsText: formatCount(item.viewCount),
  };
}

function getApiErrorMessage(error: unknown, fallbackMessage: string) {
  if (
    isAxiosError<{ message?: string }>(error) &&
    typeof error.response?.data?.message === "string"
  ) {
    return error.response.data.message;
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return fallbackMessage;
}

const UserProfilePage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabId>("portfolio");
  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [summary, setSummary] = useState<PortfolioSummaryResponse | null>(null);
  const [dashboard, setDashboard] = useState<PortfolioDashboardResponse | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [isFollowSubmitting, setIsFollowSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [feedItems, setFeedItems] = useState<UserProfileShortformCard[]>([]);
  const [isFeedLoading, setIsFeedLoading] = useState(false);
  const [feedErrorMessage, setFeedErrorMessage] = useState("");
  const [feedInitialized, setFeedInitialized] = useState(false);
  const [hasMoreFeedItems, setHasMoreFeedItems] = useState(false);

  const appUserId = parseAppUserId(searchParams.get("appUserId"));

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      if (!appUserId) {
        setErrorMessage("사용자 정보를 찾을 수 없습니다.");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setErrorMessage("");

        const profileResponse = await getPublicProfile(appUserId);
        let summaryResponse: PortfolioSummaryResponse | null = null;
        let dashboardResponse: PortfolioDashboardResponse | null = null;

        if (profileResponse.data.profilePublic) {
          [summaryResponse, dashboardResponse] = await Promise.all([
            getPublicPortfolioSummary(appUserId),
            getPublicPortfolioDashboard(appUserId),
          ]);
        }

        if (!mounted) return;

        setProfile(profileResponse.data);
        setSummary(summaryResponse);
        setDashboard(dashboardResponse);
      } catch (error) {
        console.error(error);
        if (!mounted) return;
        setErrorMessage("프로필을 불러오지 못했습니다.");
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    void load();

    return () => {
      mounted = false;
    };
  }, [appUserId]);

  useEffect(() => {
    setFeedItems([]);
    setIsFeedLoading(false);
    setFeedErrorMessage("");
    setFeedInitialized(false);
    setHasMoreFeedItems(false);
  }, [appUserId]);

  useEffect(() => {
    let mounted = true;

    const loadFeed = async () => {
      if (!appUserId || activeTab !== "feed" || feedInitialized) {
        return;
      }

      try {
        setIsFeedLoading(true);
        setFeedErrorMessage("");

        const response = await fetchUserProfileShortforms({
          userId: appUserId,
          size: PUBLIC_PROFILE_SHORTFORM_PAGE_SIZE,
        });

        if (!mounted) return;

        setFeedItems(response.data.items.map(mapShortformCard));
        setHasMoreFeedItems(Boolean(response.data.hasMore));
      } catch (error) {
        console.error(error);
        if (!mounted) return;
        setFeedErrorMessage(
          getApiErrorMessage(error, "상대방 피드를 불러오지 못했습니다."),
        );
      } finally {
        if (mounted) {
          setIsFeedLoading(false);
          setFeedInitialized(true);
        }
      }
    };

    void loadFeed();

    return () => {
      mounted = false;
    };
  }, [activeTab, appUserId, feedInitialized]);

  const topHoldingNames = useMemo(
    () => dashboard?.topHoldings.slice(0, 3).map((item) => item.stockName) ?? [],
    [dashboard],
  );
  const isPortfolioHidden = profile ? !profile.profilePublic : false;

  const handleFollowToggle = async () => {
    if (!profile || isFollowSubmitting) return;

    try {
      setIsFollowSubmitting(true);
      const response = profile.followedByMe
        ? await unfollowUser(profile.appUserId)
        : await followUser(profile.appUserId);

      setProfile((current) =>
        current
          ? {
              ...current,
              followedByMe: response.data.following,
              followerCount: Math.max(
                0,
                current.followerCount + (response.data.following ? 1 : -1),
              ),
            }
          : current,
      );
    } catch (error) {
      console.error(error);
      setErrorMessage("팔로우 상태를 변경하지 못했습니다.");
    } finally {
      setIsFollowSubmitting(false);
    }
  };

  const handleFeedCardClick = (shortformId: string) => {
    navigate("/feed", {
      state: {
        initialShortformId: shortformId,
        initialFeedTab: "RECOMMEND",
        uploaderAppUserId: appUserId,
      },
    });
  };

  if (isLoading) {
    return (
      <section className="min-h-[calc(100vh-56px)] bg-white px-4 py-8">
        <div className="mx-auto max-w-[420px] rounded-[20px] bg-[#F7F8FB] px-4 py-8 text-center text-[14px] text-[#7d8293]">
          프로필을 불러오는 중입니다.
        </div>
      </section>
    );
  }

  if (!profile) {
    return (
      <section className="min-h-[calc(100vh-56px)] bg-white px-4 py-8">
        <div className="mx-auto max-w-[420px] rounded-[20px] bg-[#FFF7F7] px-4 py-8 text-center text-[14px] text-[#C15D5D]">
          {errorMessage || "프로필을 찾을 수 없습니다."}
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-[calc(100vh-56px)] bg-white pb-10">
      <div className="mx-auto max-w-[420px] px-4 pb-6 pt-8">
        {errorMessage ? (
          <div className="mb-4 rounded-[16px] border border-[#F2D4D4] bg-[#FFF7F7] px-4 py-3 text-[13px] font-medium text-[#C15D5D]">
            {errorMessage}
          </div>
        ) : null}

        <section className="bg-white px-1 pb-8 pt-2">
          <div className="flex flex-col items-center">
            <div className="h-28 w-28 overflow-hidden rounded-full border-[5px] border-[#e8e9f7] bg-[#F1F3F8]">
              {profile.profileImageUrl ? (
                <img
                  src={profile.profileImageUrl}
                  alt={profile.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-[#9AA2B2]">
                  <span className="material-symbols-outlined text-[32px]">
                    person
                  </span>
                </div>
              )}
            </div>

            <h2 className="mt-4 text-[26px] font-semibold tracking-[-0.04em] text-[#1d2033]">
              {profile.name}
            </h2>
            <p className="mt-0 text-[15px] font-medium text-[#7d8293]">
              @{profile.userId}
            </p>

            <button
              type="button"
              onClick={() => void handleFollowToggle()}
              disabled={isFollowSubmitting}
              className={`mt-5 h-12 w-full rounded-full border text-[13px] font-bold transition-colors disabled:opacity-60 ${
                profile.followedByMe
                  ? "border-[#D9DDE7] bg-[#F5F7FB] text-[#5F667A]"
                  : "border-primary bg-primary text-white shadow-[0_10px_20px_rgba(76,71,238,0.24)]"
              }`}
            >
              {profile.followedByMe ? "팔로잉" : "팔로우"}
            </button>
          </div>

          <section className="mt-8 grid grid-cols-3 rounded-[20px] bg-gray-50 px-3 py-3">
            <Link
              to={`/profile/follows?tab=followers&appUserId=${profile.appUserId}`}
              className="text-center"
            >
              <p className="text-[22px] font-extrabold tracking-[-0.03em] text-[#1f2534]">
                {profile.followerCount}
              </p>
              <p className="mt-2 text-[12px] font-semibold text-[#8e92a1]">
                팔로워
              </p>
            </Link>
            <Link
              to={`/profile/follows?tab=followings&appUserId=${profile.appUserId}`}
              className="border-x border-[#dfe3ef] text-center"
            >
              <p className="text-[22px] font-extrabold tracking-[-0.03em] text-[#1f2534]">
                {profile.followingCount}
              </p>
              <p className="mt-2 text-[12px] font-semibold text-[#8e92a1]">
                팔로잉
              </p>
            </Link>
            <div className="text-center">
              <p className="text-[22px] font-extrabold tracking-[-0.03em] text-[#1f2534]">
                {isPortfolioHidden ? "-" : summary?.holdingCount ?? 0}
              </p>
              <p className="mt-2 text-[12px] font-semibold text-[#8e92a1]">
                보유종목
              </p>
            </div>
          </section>

          <section className="mt-9 border-b border-[#ebedf4]">
            <div className="flex">
              <button
                type="button"
                onClick={() => setActiveTab("feed")}
                className={`flex flex-1 items-center justify-center gap-2 py-3 text-[13px] font-bold ${
                  activeTab === "feed" ? "text-primary" : "text-[#9da4b7]"
                }`}
              >
                피드
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("portfolio")}
                className={`flex flex-1 items-center justify-center gap-2 py-3 text-[13px] font-bold ${
                  activeTab === "portfolio" ? "text-primary" : "text-[#9da4b7]"
                }`}
              >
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
            <section className="space-y-4 pt-5">
              {isFeedLoading ? (
                <div className="grid grid-cols-2 gap-4">
                  {Array.from({ length: 4 }).map((_, index) => (
                    <div
                      key={index}
                      className="aspect-[9/16] animate-pulse rounded-2xl bg-[#edf0f6]"
                    />
                  ))}
                </div>
              ) : null}

              {!isFeedLoading && feedErrorMessage ? (
                <article className="rounded-[22px] border border-[#f1d4d4] bg-[#fff7f7] px-5 py-4 text-center">
                  <p className="text-[14px] font-semibold text-[#bf4d4d]">
                    상대방 피드를 불러오지 못했습니다.
                  </p>
                  <p className="mt-2 text-[12px] leading-5 text-[#8f6161]">
                    {feedErrorMessage}
                  </p>
                </article>
              ) : null}

              {!isFeedLoading &&
              !feedErrorMessage &&
              feedInitialized &&
              feedItems.length === 0 ? (
                <article className="rounded-[22px] border border-[#e2e3e8] bg-[#f8f9fb] px-5 py-6 text-center">
                  <p className="text-[14px] font-semibold text-[#4a4f63]">
                    아직 업로드한 영상이 없습니다.
                  </p>
                </article>
              ) : null}

              {!isFeedLoading && !feedErrorMessage && feedItems.length > 0 ? (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    {feedItems.map((card) => (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => handleFeedCardClick(card.id)}
                        className="block text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-2xl"
                        aria-label="숏폼 재생하기"
                      >
                        <FeedCard
                          thumbnail={card.thumbnail}
                          title={card.title}
                          views={card.viewsText}
                        />
                      </button>
                    ))}
                  </div>
                  {hasMoreFeedItems ? (
                    <p className="text-center text-[12px] font-medium text-[#8e92a1]">
                      더 많은 영상이 다음 페이지에 남아 있습니다.
                    </p>
                  ) : null}
                </>
              ) : null}
            </section>
          ) : (
            <section className="space-y-4 pt-5">
              {isPortfolioHidden ? (
                <article className="rounded-[28px] border border-slate-200 bg-slate-50 px-5 py-6 text-center shadow-[0_8px_20px_rgba(15,23,42,0.03)]">
                  <p className="text-[15px] font-semibold text-slate-900">
                    이 사용자는 프로필 공개를 허용하지 않았습니다.
                  </p>
                  <p className="mt-2 text-[13px] text-slate-500">
                    포트폴리오 요약은 비공개 상태입니다.
                  </p>
                </article>
              ) : null}
              {!isPortfolioHidden ? (
                <article className="rounded-[28px] border border-slate-200 bg-slate-50 px-5 py-6 shadow-[0_8px_20px_rgba(15,23,42,0.03)]">
                <h3 className="text-[18px] font-semibold text-slate-900">
                  포트폴리오 요약
                </h3>
                <div className="mt-4 grid grid-cols-2 gap-3 text-[13px]">
                  <div className="rounded-[18px] bg-white px-4 py-4">
                    <p className="text-slate-500">총 자산</p>
                    <p className="mt-2 text-[18px] font-bold text-slate-900">
                      {summary?.totalAssetAmount?.toLocaleString() ?? "0"}원
                    </p>
                  </div>
                  <div className="rounded-[18px] bg-white px-4 py-4">
                    <p className="text-slate-500">수익률</p>
                    <p className="mt-2 text-[18px] font-bold text-slate-900">
                      {summary?.totalProfitRate?.toFixed(2) ?? "0.00"}%
                    </p>
                  </div>
                </div>
                <div className="mt-4 rounded-[18px] bg-white px-4 py-4">
                  <p className="text-[13px] text-slate-500">상위 보유 종목</p>
                  <p className="mt-2 text-[15px] font-semibold text-slate-900">
                    {topHoldingNames.length > 0
                      ? topHoldingNames.join(", ")
                      : "보유 종목이 없습니다."}
                  </p>
                </div>
                </article>
              ) : null}
            </section>
          )}
        </section>
      </div>
    </section>
  );
};

export default UserProfilePage;
