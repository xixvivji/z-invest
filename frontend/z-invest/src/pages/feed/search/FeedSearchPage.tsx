import { useState } from "react";
import Header from "@/widgets/header/Header";
import FeedCardGrid from "@/widgets/feed-card-grid/FeedCardGrid";
import StockSearchBar from "@/widgets/stock-search/StockSearchBar";

type Feed = {
  id: number;
  thumbnail: string;
  title: string;
  author: string;
  authorImage: string;
  views: string;
  price: string;
  status: "up" | "down" | "same";
};

export default function FeedSearchPage() {
  const [feeds, setFeeds] = useState<Feed[]>([]);
  const [loading, setLoading] = useState(false);
  const [stock, setStock] = useState("");
  const [sort, setSort] = useState<"popular" | "latest">("popular");

  const mockFetch = () => {
    const newFeeds: Feed[] = Array.from({ length: 6 }, () => ({
      id: Math.random(),
      thumbnail: "/images/thumb1.png",
      title: "삼성전자 장기투자 전략 공개",
      author: "주식요정",
      authorImage: "/images/profile1.png",
      views: "120K",
      price: "78,500",
      status: ["up", "down", "same"][Math.floor(Math.random() * 3)] as
        | "up"
        | "down"
        | "same",
    }));

    setFeeds((prev) => [...prev, ...newFeeds]);
  };

  const handleSearch = (s: string) => {
    setStock(s);
    setFeeds([]);
    setLoading(true);

    setTimeout(() => {
      mockFetch();
      setLoading(false);
    }, 1000);
  };

  const loadMore = () => {
    if (loading) return;

    setLoading(true);

    setTimeout(() => {
      mockFetch();
      setLoading(false);
    }, 1000);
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
                onClick={() => setSort("popular")}
                className={`flex-1 py-1 text-sm rounded-full ${
                  sort === "popular"
                    ? "bg-white shadow text-primary"
                    : "text-gray-400"
                }`}
              >
                인기순
              </button>

              <button
                onClick={() => setSort("latest")}
                className={`flex-1 py-1.5 text-sm rounded-full ${
                  sort === "latest"
                    ? "bg-white shadow text-primary"
                    : "text-gray-400"
                }`}
              >
                최신순
              </button>
            </div>
          </div>

          {/* 피드 */}
          <FeedCardGrid feeds={feeds} loading={loading} loadMore={loadMore} />
        </>
      )}
    </div>
  );
}
