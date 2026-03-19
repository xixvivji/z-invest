import { useState } from "react";
import FeedCardGrid from "@/widgets/feed-card-grid/FeedCardGrid";
import StockSearchBar from "@/widgets/stock-search/StockSearchBar";
import { searchShortforms } from "@/shared/api/shortform";
import type { StockSearchResult } from "@/shared/api/stock";
import Header from "@/widgets/header/Header";

interface ShortformFeed {
  shortformId: string;
  thumbnailUrl: string;
  title: string;
  uploaderInfo?: {
    nickname: string;
    profileImageUrl: string;
  };
  viewCount: number;
  // 필요한 필드 추가 가능
}

export default function FeedSearchPage() {
  const [feeds, setFeeds] = useState<ShortformFeed[]>([]);
  const [loading, setLoading] = useState(false);
  const [stock, setStock] = useState("");
  const [sort, setSort] = useState<"POPULAR" | "LATEST">("POPULAR");
  const [cursor, setCursor] = useState<string | undefined>(undefined);
  const [hasMore, setHasMore] = useState(true);

  const handleSearch = (value: string | StockSearchResult) => {
    const keyword = typeof value === "string" ? value : value.name;
    setStock(keyword);
    setFeeds([]);
    setCursor(undefined);
    setHasMore(true);
    fetchFeeds(keyword, sort, undefined, true);
  };

  const fetchFeeds = async (
    keyword: string,
    sortType: "POPULAR" | "LATEST",
    nextCursor?: string,
    isNewSearch?: boolean,
  ) => {
    setLoading(true);
    try {
      const res = await searchShortforms({
        keyword,
        sort: sortType,
        cursor: nextCursor,
        size: 10,
      });
      setFeeds((prev) =>
        isNewSearch ? res.data.items : [...prev, ...res.data.items],
      );
      setCursor(res.data.nextCursor);
      setHasMore(res.data.hasMore);
    } finally {
      setLoading(false);
    }
  };

  const loadMore = () => {
    if (loading || !hasMore) return;
    fetchFeeds(stock, sort, cursor);
  };

  return (
    <div className="max-w-[360px] mx-auto min-h-screen bg-white ">
      <Header
        title="피드 검색"
        backgroundClass="bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/65"
      />

      <div className="mt-3">
        <StockSearchBar onSearch={handleSearch} />
      </div>

      {stock && (
        <>
          {/* 검색 태그 */}
          <div className="px-4 mt-3">
            <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs">
              #{stock}
            </span>
          </div>

          {/* 정렬 */}
          <div className="flex px-4 mt-3 mb-3">
            <div className="flex bg-gray-100 rounded-full p-1 w-full">
              <button
                onClick={() => {
                  setSort("POPULAR");
                  setFeeds([]);
                  setCursor(undefined);
                  setHasMore(true);
                  fetchFeeds(stock, "POPULAR", undefined, true);
                }}
                className={`flex-1 py-1 text-sm rounded-full ${
                  sort === "POPULAR"
                    ? "bg-white shadow text-primary"
                    : "text-gray-400"
                }`}
              >
                인기순
              </button>

              <button
                onClick={() => {
                  setSort("LATEST");
                  setFeeds([]);
                  setCursor(undefined);
                  setHasMore(true);
                  fetchFeeds(stock, "LATEST", undefined, true);
                }}
                className={`flex-1 py-1.5 text-sm rounded-full ${
                  sort === "LATEST"
                    ? "bg-white shadow text-primary"
                    : "text-gray-400"
                }`}
              >
                최신순
              </button>
            </div>
          </div>

          {/* 피드 */}
          <FeedCardGrid
            feeds={feeds.map((feed) => ({
              id: Number(feed.shortformId),
              thumbnail: feed.thumbnailUrl,
              title: feed.title,
              author: feed.uploaderInfo?.nickname ?? "",
              authorImage: feed.uploaderInfo?.profileImageUrl ?? "",
              views: String(feed.viewCount),
              price: "-",
              status: "same",
            }))}
            loading={loading}
            loadMore={loadMore}
          />
        </>
      )}
    </div>
  );
}
