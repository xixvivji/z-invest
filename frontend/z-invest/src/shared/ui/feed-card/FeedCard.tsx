import UpIcon from "@/shared/assets/icons/up.svg";
import DownIcon from "@/shared/assets/icons/down.svg";
import NoChangeIcon from "@/shared/assets/icons/NoChange.svg";
import PlayIcon from "@/shared/assets/icons/play.svg";

interface Props {
  thumbnail: string;
  title: string;
  author: string;
  authorImage: string;
  views: string;
  price: string;
  status: "up" | "down" | "same";
}

export default function FeedCard({
  thumbnail,
  title,
  author,
  authorImage,
  views,
  price,
  status,
}: Props) {
  const icon =
    status === "up" ? UpIcon : status === "down" ? DownIcon : NoChangeIcon;

  return (
    <div className="relative w-full aspect-[9/16] rounded-2xl overflow-hidden bg-gray-200">
      <img
        src={thumbnail}
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* 조회수 */}
      <div className="absolute top-3 left-3 flex items-center gap-1 bg-black/50 px-3 py-1 text-xs text-white rounded-full">
        <img src={PlayIcon} className="w-3 h-3" alt="play" />
        <span>{views}</span>
      </div>

      {/* 하단 */}
      <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/70 to-transparent text-white">
        <div className="flex items-center gap-2 mb-1">
          <img src={authorImage} className="w-6 h-6 rounded-full" />
          <span className="text-xs">{author}</span>
        </div>

        <p className="text-sm font-semibold line-clamp-2 mb-2">{title}</p>

        <div className="flex items-center gap-1 text-xs bg-white/20 px-2 py-1 rounded-full w-fit">
          <img src={icon} className="w-3 h-3" />
          <span>{price}원</span>
        </div>
      </div>
    </div>
  );
}
