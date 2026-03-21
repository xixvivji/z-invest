// src/pages/feed/ui/FeedHomePage.tsx

import { useEffect, useState } from "react";
import FeedItem from "@/features/feed/ui/FeedItem";
import { renderIcon } from "@/features/feed/lib/renderIcon";
import { fetchShortformFeed } from "@/shared/api/shortform";
import type { ShortformFeedItemResponse } from "@/entities/shortform/model/shortform";
import { useNavigate } from "react-router-dom";

const FeedHomePage = () => {
  type TabType = "RECOMMEND" | "FOLLOWING" | "OFFICIAL";
  const [activeTab, setActiveTab] = useState<TabType>("RECOMMEND");
  const [feeds, setFeeds] = useState<ShortformFeedItemResponse[]>([]);
  const [loading, setLoading] = useState(false);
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
        feeds.map((feed) => (
          <FeedItem
            key={feed.shortformId}
            id={feed.shortformId}
            stockName={feed.title}
            stockCode={feed.stockTags?.[0]?.stockTicker || ""}
            videoUrl={feed.videoUrl}
            thumbnailUrl={feed.thumbnailUrl}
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
          />
        ))
      )}

      <div className="h-20 bg-black snap-none" />
    </main>
  );
};

export default FeedHomePage;
