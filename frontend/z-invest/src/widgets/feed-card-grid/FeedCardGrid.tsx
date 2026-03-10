import { useEffect, useRef } from "react";
import FeedCard from "@/shared/ui/feed-card/FeedCard";
import FeedCardSkeleton from "@/widgets/feed-card-grid/FeedCardSkeleton";

interface Feed {
  id: number;
  thumbnail: string;
  title: string;
  author: string;
  authorImage: string;
  views: string;
  price: string;
  status: "up" | "down" | "same";
}

interface Props {
  feeds?: Feed[];
  loading?: boolean;
  loadMore?: () => void;
}

export default function FeedCardGrid({
  feeds = [],
  loading = false,
  loadMore = () => {},
}: Props) {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        loadMore();
      }
    });

    if (bottomRef.current) observer.observe(bottomRef.current);

    return () => observer.disconnect();
  }, [loadMore]);

  return (
    <div className="grid grid-cols-2 gap-4 px-4 pb-20">
      {feeds.map((feed) => (
        <FeedCard key={feed.id} {...feed} />
      ))}

      {loading &&
        Array.from({ length: 4 }).map((_, i) => <FeedCardSkeleton key={i} />)}

      <div ref={bottomRef} />
    </div>
  );
}
