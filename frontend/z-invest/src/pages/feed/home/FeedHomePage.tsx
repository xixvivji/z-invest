// src/pages/feed/ui/FeedHomePage.tsx
import { useState } from "react";
import { FeedItem } from "@/features/feed/ui/FeedItem";
import { renderIcon } from "@/features/feed/lib/renderIcon";

const FeedHomePage = () => {
  const [activeTab, setActiveTab] = useState("추천");

  const dummyFeeds = [
    { id: 1, stockName: "삼성전자", stockCode: "KOSPI·005930" },
    { id: 2, stockName: "SK하이닉스", stockCode: "KOSPI·000660" },
    { id: 3, stockName: "현대차", stockCode: "KOSPI·005380" },
  ];

  const tabs = ["추천", "팔로잉", "공식"];
  const searchIconPath = "/src/features/feed/icons/search.svg";

  return (
    <main className="relative h-screen w-full overflow-y-scroll snap-y snap-mandatory bg-black scrollbar-hide">
      {/* --- 상단 바 --- */}
      <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 pt-12 pb-4 bg-gradient-to-b from-black/60 to-transparent">
        <nav className="flex items-center gap-8">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className="relative flex flex-col items-center group"
            >
              <span
                className={`text-[17px] font-bold transition-colors ${
                  activeTab === tab ? "text-white" : "text-white/60"
                }`}
              >
                {tab}
              </span>
              {/* 활성화된 탭 아래 보라색 바 (사진의 디자인 반영) */}
              {activeTab === tab && (
                <div className="absolute -bottom-2 w-10 h-[3px] bg-primary rounded-full shadow-[0_0_8px_rgba(119,119,221,0.8)]" />
              )}
            </button>
          ))}
        </nav>

        {/* 검색 아이콘 (svg 파일 반영) */}
        <button className="p-2 active:scale-90 transition-transform">
          {renderIcon(searchIconPath, "text-white", "w-6 h-6")}
        </button>
      </header>
      {/* ---------------------------------- */}

      {dummyFeeds.map((feed) => (
        <FeedItem
          key={feed.id}
          id={feed.id}
          stockName={feed.stockName}
          stockCode={feed.stockCode}
        />
      ))}

      {/* 하단 여백 확보 (내비게이션 바 고려) */}
      <div className="h-20 bg-black snap-none" />
    </main>
  );
};

export default FeedHomePage;
