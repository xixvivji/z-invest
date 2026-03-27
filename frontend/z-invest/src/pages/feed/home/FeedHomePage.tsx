import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import FeedItem from "@/features/feed/ui/FeedItem";
import type { ShortformFeedItemResponse } from "@/entities/shortform/model/shortform";
import { fetchShortformFeed } from "@/shared/api/shortform";
import { getQuizStatus } from "@/shared/api/quiz";

const FEED_MUTE_PREFERENCE_KEY = "feed-muted-preference";
type TabType = "RECOMMEND" | "FOLLOWING" | "OFFICIAL";

type FeedNavigationState = {
  initialShortformId?: string;
  initialFeedTab?: TabType;
  uploaderAppUserId?: number;
};

const FEED_TABS: { label: string; value: TabType }[] = [
  { label: "추천", value: "RECOMMEND" },
  { label: "팔로잉", value: "FOLLOWING" },
  { label: "공식", value: "OFFICIAL" },
];

function isFeedTab(value: unknown): value is TabType {
  return (
    value === "RECOMMEND" || value === "FOLLOWING" || value === "OFFICIAL"
  );
}

function readFeedMutePreference() {
  if (typeof window === "undefined") {
    return true;
  }

  return window.localStorage.getItem(FEED_MUTE_PREFERENCE_KEY) !== "unmuted";
}

const FeedHomePage = () => {
  const location = useLocation();
  const navigationState = location.state as FeedNavigationState | null;
  const [activeTab, setActiveTab] = useState<TabType>(() =>
    isFeedTab(navigationState?.initialFeedTab)
      ? navigationState.initialFeedTab
      : "RECOMMEND",
  );
  const [feeds, setFeeds] = useState<ShortformFeedItemResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [quizCompletedToday, setQuizCompletedToday] = useState<boolean | null>(null);
  const [activeFeedId, setActiveFeedId] = useState<string | null>(null);
  const [pendingInitialShortformId, setPendingInitialShortformId] = useState<
    string | null
  >(
    typeof navigationState?.initialShortformId === "string"
      ? navigationState.initialShortformId
      : null,
  );
  const [isMuted, setIsMuted] = useState(readFeedMutePreference);
  const feedContainerRef = useRef<HTMLElement | null>(null);
  const feedItemRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const visibilityRatiosRef = useRef<Record<string, number>>({});
  const initialFocusedShortformIdRef = useRef<string | null>(
    typeof navigationState?.initialShortformId === "string"
      ? navigationState.initialShortformId
      : null,
  );
  const feedCacheRef = useRef<Partial<Record<TabType, ShortformFeedItemResponse[]>>>(
    {},
  );
  const loadRequestIdRef = useRef(0);
  const navigate = useNavigate();
  const uploaderAppUserIdRef = useRef<number | undefined>(
    navigationState?.uploaderAppUserId,
  );
  const profilePinnedRef = useRef(false);

  useEffect(() => {
    if (typeof navigationState?.initialShortformId !== "string") {
      return;
    }

    setPendingInitialShortformId(navigationState.initialShortformId);
    initialFocusedShortformIdRef.current = navigationState.initialShortformId;
    uploaderAppUserIdRef.current = navigationState.uploaderAppUserId;

    if (isFeedTab(navigationState.initialFeedTab)) {
      setActiveTab(navigationState.initialFeedTab);
    }
  }, [location.key, navigationState]);

  useEffect(() => {
    let cancelled = false;
    const requestId = ++loadRequestIdRef.current;

    const loadFeedByTab = async (tab: TabType) => {
      const cachedFeeds = feedCacheRef.current[tab];
      if (cachedFeeds) {
        return cachedFeeds;
      }

      const response = await fetchShortformFeed({ type: tab });
      const items = response.data.items || [];
      feedCacheRef.current[tab] = items;
      return items;
    };

    const loadFeeds = async () => {
      setLoading(true);

      // 탭 전환 시 프로필에서 고정했던 캐시 초기화
      if (profilePinnedRef.current && !pendingInitialShortformId) {
        delete feedCacheRef.current["RECOMMEND"];
        profilePinnedRef.current = false;
      }

      try {
        // 프로필에서 특정 숏폼을 선택해서 진입한 경우
        if (pendingInitialShortformId && uploaderAppUserIdRef.current) {
          const [profileResponse, recommendFeeds] = await Promise.all([
            fetchShortformFeed({
              type: "PROFILE",
              uploaderId: uploaderAppUserIdRef.current,
            }),
            loadFeedByTab("RECOMMEND"),
          ]);

          if (cancelled || loadRequestIdRef.current !== requestId) {
            return;
          }

          const profileItems = profileResponse.data.items || [];
          const targetItem = profileItems.find(
            (feed) => feed.shortformId === pendingInitialShortformId,
          );

          if (targetItem) {
            const rest = recommendFeeds.filter(
              (feed) => feed.shortformId !== pendingInitialShortformId,
            );
            const combined = [targetItem, ...rest];
            feedCacheRef.current["RECOMMEND"] = combined;
            profilePinnedRef.current = true;
            setFeeds(combined);
            setActiveTab("RECOMMEND");
            setPendingInitialShortformId(null);
            initialFocusedShortformIdRef.current = null;
            uploaderAppUserIdRef.current = undefined;
            return;
          }

          uploaderAppUserIdRef.current = undefined;
        }

        let nextTab = activeTab;
        let nextFeeds = await loadFeedByTab(activeTab);

        if (
          pendingInitialShortformId &&
          !nextFeeds.some(
            (feed) => feed.shortformId === pendingInitialShortformId,
          )
        ) {
          for (const tab of FEED_TABS.map((item) => item.value)) {
            if (tab === activeTab) {
              continue;
            }

            const candidateFeeds = await loadFeedByTab(tab);
            if (
              candidateFeeds.some(
                (feed) => feed.shortformId === pendingInitialShortformId,
              )
            ) {
              nextTab = tab;
              nextFeeds = candidateFeeds;
              break;
            }
          }
        }

        if (cancelled || loadRequestIdRef.current !== requestId) {
          return;
        }

        setFeeds(nextFeeds);

        if (nextTab !== activeTab) {
          setActiveTab(nextTab);
        }

        if (
          pendingInitialShortformId &&
          !nextFeeds.some(
            (feed) => feed.shortformId === pendingInitialShortformId,
          )
        ) {
          initialFocusedShortformIdRef.current = null;
          setPendingInitialShortformId(null);
        }
      } finally {
        if (!cancelled && loadRequestIdRef.current === requestId) {
          setLoading(false);
        }
      }
    };

    void loadFeeds();

    return () => {
      cancelled = true;
    };
  }, [activeTab, pendingInitialShortformId]);

  useEffect(() => {
    getQuizStatus()
      .then((res) => setQuizCompletedToday(res.data.completedToday))
      .catch(() => setQuizCompletedToday(false));
  }, []);

  useEffect(() => {
    visibilityRatiosRef.current = {};

    if (feeds.length === 0) {
      setActiveFeedId(null);
      return;
    }

    const initialFeedId =
      feeds.find(
        (feed) =>
          feed.shortformId === pendingInitialShortformId ||
          feed.shortformId === initialFocusedShortformIdRef.current,
      )?.shortformId ?? feeds[0].shortformId;

    setActiveFeedId(initialFeedId);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const feedId = entry.target.getAttribute("data-feed-id");
          if (!feedId) return;

          visibilityRatiosRef.current[feedId] = entry.isIntersecting
            ? entry.intersectionRatio
            : 0;
        });

        const nextActiveFeedId =
          Object.entries(visibilityRatiosRef.current).sort(
            (a, b) => b[1] - a[1],
          )[0]?.[0] ?? feeds[0]?.shortformId;

        if (nextActiveFeedId) {
          setActiveFeedId((current) =>
            current === nextActiveFeedId ? current : nextActiveFeedId,
          );
        }
      },
      {
        root: feedContainerRef.current,
        threshold: [0.35, 0.6, 0.85],
      },
    );

    feeds.forEach((feed) => {
      const target = feedItemRefs.current[feed.shortformId];
      if (target) {
        visibilityRatiosRef.current[feed.shortformId] = 0;
        observer.observe(target);
      }
    });

    return () => observer.disconnect();
  }, [feeds, pendingInitialShortformId]);

  useEffect(() => {
    if (!pendingInitialShortformId) {
      return;
    }

    const targetFeed = feeds.find(
      (feed) => feed.shortformId === pendingInitialShortformId,
    );
    const targetNode = feedItemRefs.current[pendingInitialShortformId];
    const feedContainer = feedContainerRef.current;

    if (!targetFeed || !targetNode || !feedContainer) {
      return;
    }

    setActiveFeedId(pendingInitialShortformId);

    const animationFrameId = window.requestAnimationFrame(() => {
      initialFocusedShortformIdRef.current = pendingInitialShortformId;
      feedContainer.scrollTo({
        top: targetNode.offsetTop,
        behavior: "auto",
      });
      setPendingInitialShortformId(null);
    });

    return () => {
      window.cancelAnimationFrame(animationFrameId);
    };
  }, [feeds, pendingInitialShortformId]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    window.localStorage.setItem(
      FEED_MUTE_PREFERENCE_KEY,
      isMuted ? "muted" : "unmuted",
    );
  }, [isMuted]);

  const setFeedItemRef = (feedId: string) => (node: HTMLDivElement | null) => {
    feedItemRefs.current[feedId] = node;
  };


  const handleSearch = () => {
    navigate("/feed/search");
  };

  return (
    <main
      ref={feedContainerRef}
      className="relative h-screen w-full overflow-y-scroll snap-y snap-mandatory bg-black scrollbar-hide"
    >
      <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 pt-12 pb-4 bg-gradient-to-b from-black/60 to-transparent">
        <nav className="flex items-center gap-8">
          {FEED_TABS.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              className="relative flex flex-col items-center group"
            >
              <span
                className={`text-[17px] font-bold transition-colors ${
                  activeTab === tab.value ? "text-white" : "text-white/60"
                }`}
              >
                {tab.label}
              </span>
              {activeTab === tab.value && (
                <div className="absolute -bottom-2 w-10 h-[3px] bg-primary rounded-full shadow-[0_0_8px_rgba(119,119,221,0.8)]" />
              )}
            </button>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          {/* 데일리 퀴즈 버튼 */}
          {quizCompletedToday !== true ? (
            <button
              onClick={() => navigate("/quiz")}
              className="relative flex items-center gap-1.5 rounded-full bg-[#FFD700]/90 px-3 py-1.5 text-[12px] font-bold text-[#1d2033] shadow-[0_2px_8px_rgba(255,215,0,0.4)] transition-all hover:bg-[#FFD700] active:scale-90"
            >
              <span className="text-[14px]">{"\uD83E\uDDE0"}</span>
              <span>{"\uD034\uC988"}</span>
            </button>
          ) : null}

          <button
            className="p-2 active:scale-90 transition-transform"
            onClick={handleSearch}
          >
            <svg className="w-6 h-6" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M16.6 18L10.3 11.7C9.8 12.1 9.225 12.4167 8.575 12.65C7.925 12.8833 7.23333 13 6.5 13C4.68333 13 3.14583 12.3708 1.8875 11.1125C0.629167 9.85417 0 8.31667 0 6.5C0 4.68333 0.629167 3.14583 1.8875 1.8875C3.14583 0.629167 4.68333 0 6.5 0C8.31667 0 9.85417 0.629167 11.1125 1.8875C12.3708 3.14583 13 4.68333 13 6.5C13 7.23333 12.8833 7.925 12.65 8.575C12.4167 9.225 12.1 9.8 11.7 10.3L18 16.6L16.6 18ZM6.5 11C7.75 11 8.8125 10.5625 9.6875 9.6875C10.5625 8.8125 11 7.75 11 6.5C11 5.25 10.5625 4.1875 9.6875 3.3125C8.8125 2.4375 7.75 2 6.5 2C5.25 2 4.1875 2.4375 3.3125 3.3125C2.4375 4.1875 2 5.25 2 6.5C2 7.75 2.4375 8.8125 3.3125 9.6875C4.1875 10.5625 5.25 11 6.5 11Z" fill="white"/>
            </svg>
          </button>
        </div>
      </header>

      {loading && feeds.length === 0 ? (
        <div className="text-white text-center mt-32">로딩 중...</div>
      ) : (
        feeds.map((feed) => (
          <FeedItem
            key={feed.shortformId}
            ref={setFeedItemRef(feed.shortformId)}
            id={feed.shortformId}
            stockName={feed.title}
            stockCode={feed.stockTags?.[0]?.stockTicker || ""}
            reportStockName={feed.stockTags?.[0]?.stockName || feed.title}
            videoUrl={feed.videoUrl}
            thumbnailUrl={feed.thumbnailUrl}
            userProfileUrl={feed.uploaderInfo?.profileImageUrl}
            uploaderAppUserId={feed.uploaderInfo?.id}
            isInitiallyFollowed={feed.uploaderInfo?.followedByMe}
            isMuted={isMuted}
            onMutedChange={setIsMuted}
            isLiked={feed.liked}
            likeCount={feed.likeCount}
            viewCount={feed.viewCount}
            sttSummary1={
              feed.sttSummary1 ?? feed.aiSummary1 ?? feed.ai_summary_1
            }
            sttSummary2={
              feed.sttSummary2 ?? feed.aiSummary2 ?? feed.ai_summary_2
            }
            sttSummary3={
              feed.sttSummary3 ?? feed.aiSummary3 ?? feed.ai_summary_3
            }
            sttStatus={feed.sttStatus}
            active={feed.shortformId === activeFeedId}
          />
        ))
      )}

      <div className="h-20 bg-black snap-none" />
    </main>
  );
};

export default FeedHomePage;
