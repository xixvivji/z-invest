import UpIcon from "@/shared/assets/icons/up.svg";
import DownIcon from "@/shared/assets/icons/down.svg";
import NoChangeIcon from "@/shared/assets/icons/NoChange.svg";
import PlayIcon from "@/shared/assets/icons/play.svg";

interface Props {
  thumbnail?: string | null;
  title?: string | null;
  author?: string | null;
  authorImage?: string | null;
  views?: string | null;
  price?: string | null;
  status?: "up" | "down" | "same";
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
  const shouldShowFooter = Boolean(
    title || author || authorImage || (price && status),
  );

  return (
    <div className="relative aspect-[9/16] w-full overflow-hidden rounded-2xl bg-gray-200">
      {thumbnail ? (
        <img
          src={thumbnail}
          alt={title ?? "숏폼 썸네일"}
          className="absolute inset-0 h-full w-full object-cover"
          loading="lazy"
        />
      ) : (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#dfe4f3_0%,#cfd5e5_42%,#b8bfd2_100%)]" />
      )}

      {views ? (
        <div className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-black/50 px-3 py-1 text-xs text-white">
          <img src={PlayIcon} className="h-3 w-3" alt="play" />
          <span>{views}</span>
        </div>
      ) : null}

      {shouldShowFooter ? (
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3 text-white">
          {author || authorImage ? (
            <div className="mb-1 flex items-center gap-2">
              {authorImage ? (
                <img
                  src={authorImage}
                  alt={author ?? "작성자 이미지"}
                  className="h-6 w-6 rounded-full object-cover"
                  loading="lazy"
                />
              ) : (
                <div className="h-6 w-6 rounded-full bg-white/25" />
              )}
              {author ? <span className="text-xs">{author}</span> : null}
            </div>
          ) : null}

          {title ? (
            <p className="mb-2 line-clamp-2 text-sm font-semibold">{title}</p>
          ) : null}

          {price && status ? (
            <div className="flex w-fit items-center gap-1 rounded-full bg-white/20 px-2 py-1 text-xs">
              <img src={icon} className="h-3 w-3" alt="" aria-hidden="true" />
              <span>{price}원</span>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
