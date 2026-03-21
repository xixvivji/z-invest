// src/pages/feed/ui/FeedHomePage.tsx

import { useEffect, useState, useRef } from "react";
import FeedItem from "@/features/feed/ui/FeedItem";
import { renderIcon } from "@/features/feed/lib/renderIcon";
import { fetchShortformFeed } from "@/shared/api/shortform";
import { useNavigate } from "react-router-dom";

interface Feed {
  shortformId: string;
  title: string;
  videoUrl: string;
  thumbnailUrl: string;
  stockTags?: { stockTicker: string }[];
  liked: boolean;
  likeCount: number;
  viewCount: number;
  sttSummary1?: string;
  sttSummary2?: string;
  sttSummary3?: string;
  sttStatus?: string;
  uploaderInfo?: { id: number; nickname: string; profileImageUrl?: string };
}

const FeedHomePage = () => {
  type TabType = "RECOMMEND" | "FOLLOWING" | "OFFICIAL";
  const [activeTab, setActiveTab] = useState<TabType>("RECOMMEND");
  const [feeds, setFeeds] = useState<Feed[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeShortformId, setActiveShortformId] = useState<string | null>(
    null,
  );
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    setTimeout(() => setLoading(true), 0);
    fetchShortformFeed({ type: activeTab })
      .then((res) => {
        setFeeds(res.data.items || []);
      })
      .finally(() => setLoading(false));
  }, [activeTab]);

  const tabs: { label: string; value: TabType }[] = [
    { label: "추천", value: "RECOMMEND" },
    { label: "팔로잉", value: "FOLLOWING" },
    { label: "공식", value: "OFFICIAL" },
  ];
  const searchIconPath = "/src/features/feed/icons/search.svg";

  const handleSearch = () => {
    navigate("/feed/search");
  };

  useEffect(() => {
    if (!feeds.length) return;
    const observer = new window.IntersectionObserver(
      (entries) => {
        let maxRatio = 0;
        let activeId: string | null = null;
        entries.forEach((entry) => {
          if (entry.intersectionRatio > maxRatio) {
            maxRatio = entry.intersectionRatio;
            const idx = itemRefs.current.findIndex(
              (el: HTMLDivElement | null) => el === entry.target,
            );
            if (idx !== -1) activeId = feeds[idx]?.shortformId || null;
          }
        });
        setActiveShortformId(activeId);
      },
      {
        root: null,
        threshold: Array.from({ length: 11 }, (_, i) => i / 10),
      },
    );
    itemRefs.current.forEach((ref) => {
      if (ref) observer.observe(ref);
    });
    return () => observer.disconnect();
  }, [feeds]);

  return (
    <main className="relative h-screen w-full overflow-y-scroll snap-y snap-mandatory bg-black scrollbar-hide">
      {/* --- 상단 바 --- */}
      <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 pt-12 pb-4 bg-gradient-to-b from-black/60 to-transparent">
        <nav className="flex items-center gap-8">
          {tabs.map((tab) => (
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
        <button
          className="p-2 active:scale-90 transition-transform"
          onClick={handleSearch}
        >
          {renderIcon(searchIconPath, "text-white", "w-6 h-6")}
        </button>
      </header>
      {/* ---------------------------------- */}

      {loading ? (
        <div className="text-white text-center mt-32">로딩 중...</div>
      ) : (
        feeds.map((feed, idx) => (
          <FeedItem
            key={feed.shortformId}
            id={feed.shortformId}
            stockName={feed.title}
            stockCode={feed.stockTags?.[0]?.stockTicker || ""}
            videoUrl={feed.videoUrl}
            thumbnailUrl={feed.thumbnailUrl}
            userProfileUrl={feed.uploaderInfo?.profileImageUrl}
            isLiked={feed.liked}
            likeCount={feed.likeCount}
            viewCount={feed.viewCount}
            sttSummary1={feed.sttSummary1}
            sttSummary2={feed.sttSummary2}
            sttSummary3={feed.sttSummary3}
            sttStatus={feed.sttStatus}
            active={activeShortformId === feed.shortformId}
            ref={(el) => {
              itemRefs.current[idx] = el;
            }}
          />
        ))
      )}

      <div className="h-20 bg-black snap-none" />
    </main>
  );
};

export default FeedHomePage;
