import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { useNavigate } from "react-router-dom";
import {
  getShortformAiReport,
  type ShortformAiReportResponse,
} from "@/shared/api/ai-report";
import { renderIcon } from "@/features/feed/lib/renderIcon";
import { buildFeedAiReportData, FeedAiReportModal } from "@/widgets/aiReport/feed-report";
import { Button } from "@/shared/ui/button";
import { toggleShortformLike, increaseShortformView } from "@/shared/api/shortform";
import { followUser, unfollowUser } from "@/shared/api/profile";
import toggleIcon from "@/features/feed/icons/toggle.svg";
import likeIcon from "@/features/feed/icons/like.svg";
import shareIcon from "@/features/feed/icons/share.svg";
import moneyIcon from "@/features/feed/icons/money.svg";
import followingIcon from "@/features/feed/icons/following.svg";
import followingDoneIcon from "@/features/feed/icons/following-done.svg";
import warningIcon from "@/features/feed/icons/warning.svg";
import starIcon from "@/features/feed/icons/star.svg";
import playingIcon from "@/shared/assets/icons/playing.svg";
import stopPlayingIcon from "@/shared/assets/icons/stop_playing.svg";

interface FeedItemProps {
  id: string;
  stockName: string;
  stockCode: string;
  reportStockName?: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  userProfileUrl?: string;
  uploaderAppUserId?: number;
  isInitiallyFollowed?: boolean;
  isLiked?: boolean;
  likeCount?: number;
  viewCount?: number;
  sttSummary1?: string;
  sttSummary2?: string;
  sttSummary3?: string;
  sttStatus?: string;
  active?: boolean;
  isMuted: boolean;
  onMutedChange: (muted: boolean) => void;
}

const PLAY_ICON_PATH = playingIcon;
const PAUSE_ICON_PATH = stopPlayingIcon;

const FeedItem = forwardRef<HTMLDivElement, FeedItemProps>((props, ref) => {
  const {
    id,
    stockName,
    stockCode,
    reportStockName,
    videoUrl,
    thumbnailUrl,
    userProfileUrl,
    uploaderAppUserId,
    isInitiallyFollowed = false,
    isLiked: isLikedProp = false,
    likeCount: likeCountProp = 0,
    sttSummary1,
    sttSummary2,
    sttSummary3,
    sttStatus,
    active = false,
    isMuted: preferredMuted,
    onMutedChange,
  } = props;

  const sttCompleted = sttStatus === "COMPLETED";
  const sttSummaries = [sttSummary1, sttSummary2, sttSummary3].filter(
    (summary): summary is string => Boolean(summary),
  );
  const [remoteAiReportData, setRemoteAiReportData] =
    useState<ShortformAiReportResponse | null>(null);
  const aiReportData = buildFeedAiReportData({
    reportData: remoteAiReportData ?? undefined,
    stockName: reportStockName ?? stockName,
    stockCode,
    videoSummaries: sttSummaries,
    sttStatus,
  });
  const navigate = useNavigate();
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isAiReportOpen, setIsAiReportOpen] = useState(false);
  const [isFollowed, setIsFollowed] = useState(isInitiallyFollowed);
  const [isLiked, setIsLiked] = useState(isLikedProp);
  const [likeCount, setLikeCount] = useState(likeCountProp);
  const [playbackMuted, setPlaybackMuted] = useState(preferredMuted);
  const [isPlaybackPaused, setIsPlaybackPaused] = useState(false);
  const [isFollowSubmitting, setIsFollowSubmitting] = useState(false);
  const [playbackIndicator, setPlaybackIndicator] = useState<
    "play" | "pause" | null
  >(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const viewRecordedRef = useRef(false);

  useEffect(() => {
    if (!active || viewRecordedRef.current) return;
    viewRecordedRef.current = true;
    increaseShortformView(id).catch(() => {});
  }, [active, id]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !videoUrl) return;

    video.muted = playbackMuted;
  }, [playbackMuted, videoUrl]);

  useEffect(() => {
    setPlaybackMuted(preferredMuted);
  }, [preferredMuted]);

  useEffect(() => {
    setIsFollowed(isInitiallyFollowed);
  }, [isInitiallyFollowed]);

  useEffect(() => {
    if (active) return;

    setIsPlaybackPaused(false);
    setPlaybackIndicator(null);
  }, [active]);

  useEffect(() => {
    if (!playbackIndicator) return;

    const timeoutId = window.setTimeout(() => {
      setPlaybackIndicator(null);
    }, 500);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [playbackIndicator]);

  useEffect(() => {
    if (!isAiReportOpen || remoteAiReportData) return;

    let cancelled = false;

    const loadReport = async () => {
      const reportData = await getShortformAiReport(id);
      const missingRiskNewsUrl = reportData.riskNews?.some((item) => !item.url);

      if (missingRiskNewsUrl) {
        return getShortformAiReport(id, true);
      }

      return reportData;
    };

    loadReport()
      .then((reportData) => {
        if (!cancelled) {
          setRemoteAiReportData(reportData);
        }
      })
      .catch((error) => {
        console.error("Failed to load shortform AI report", error);
      });

    return () => {
      cancelled = true;
    };
  }, [id, isAiReportOpen, remoteAiReportData]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !videoUrl) return;

    if (!active) {
      video.pause();
      video.currentTime = 0;
      return;
    }

    if (isPlaybackPaused) {
      video.pause();
      return;
    }

    video.muted = playbackMuted;

    video.play().catch(() => {
      if (!video.muted) {
        video.muted = true;
        setPlaybackMuted(true);
      }

      video.play().catch(() => {});
    });
  }, [active, isPlaybackPaused, playbackMuted, videoUrl]);

  const stopClickPropagation = (event: MouseEvent<HTMLElement>) => {
    event.stopPropagation();
  };

  const handleFeedClick = () => {
    if (!videoRef.current || !videoUrl || !active) return;

    setIsPlaybackPaused((current) => {
      const nextPaused = !current;
      setPlaybackIndicator(nextPaused ? "pause" : "play");
      return nextPaused;
    });
  };

  const handleMuteToggle = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();

    const video = videoRef.current;
    const nextMuted = !playbackMuted;

    if (video) {
      video.muted = nextMuted;
    }

    setPlaybackMuted(nextMuted);
    onMutedChange(nextMuted);
  };

  const handleFollowToggle = async (event: MouseEvent<HTMLElement>) => {
    event.stopPropagation();

    if (!uploaderAppUserId || isFollowSubmitting) {
      return;
    }

    try {
      setIsFollowSubmitting(true);
      if (isFollowed) {
        await unfollowUser(uploaderAppUserId);
        setIsFollowed(false);
        return;
      }

      await followUser(uploaderAppUserId);
      setIsFollowed(true);
    } catch (error) {
      console.error("Failed to toggle follow", error);
    } finally {
      setIsFollowSubmitting(false);
    }
  };

  const icons = {
    toggle: toggleIcon,
    like: likeIcon,
    share: shareIcon,
    money: moneyIcon,
    following: followingIcon,
    followingDone: followingDoneIcon,
    warning: warningIcon,
    star: starIcon,
  };

  return (
    <div
      ref={ref}
      data-feed-id={id}
      className="relative h-screen w-full bg-[#222222] snap-start overflow-hidden font-sans border-b border-white/5"
      onClick={handleFeedClick}
    >
      {videoUrl ? (
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          src={videoUrl}
          poster={thumbnailUrl}
          muted={playbackMuted}
          loop
          playsInline
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-[#333333]">
          <span className="text-9xl font-black text-white/5">VIDEO {id}</span>
        </div>
      )}

      {playbackIndicator && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
          {renderIcon(
            playbackIndicator === "pause" ? PAUSE_ICON_PATH : PLAY_ICON_PATH,
            "text-white/80",
            "h-14 w-14",
          )}
        </div>
      )}

      <div
        className="absolute bottom-24 left-0 right-0 z-10 space-y-3 p-4 pr-20 pointer-events-none"
        onClick={stopClickPropagation}
      >
        <div className="flex w-full items-center pointer-events-auto">
          <div className="flex min-w-0 items-center gap-2">
            <span className="rounded-[4px] border border-white/10 bg-white/10 px-2 py-1 text-[11px] font-medium text-white backdrop-blur-md">
              {stockCode}
            </span>
            <h2 className="truncate text-[20px] font-bold text-white drop-shadow-md">
              {stockName}
            </h2>
          </div>

          <button
            onClick={() => setIsDetailOpen((current) => !current)}
            className="ml-auto flex h-6 w-6 items-center justify-center rounded-md backdrop-blur-md transition-all active:scale-90"
          >
            {renderIcon(icons.toggle, "text-white", "h-5 w-5", {
              transform: isDetailOpen ? "rotate(0deg)" : "rotate(180deg)",
            })}
          </button>
        </div>

        {isDetailOpen && (
          <div className="pointer-events-auto space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="rounded-2xl border border-white/10 bg-black/60 p-4 shadow-2xl backdrop-blur-xl">
              {sttCompleted && sttSummaries.length > 0 && (
                <>
                  <div className="mb-2 flex items-center gap-1.5">
                    {renderIcon(icons.star, "text-primary-3", "h-3 w-3")}
                    <span className="text-[11px] font-bold uppercase tracking-tight text-primary-3">
                      AI Insight
                    </span>
                  </div>
                  <ul className="mb-4 space-y-1.5">
                    {sttSummaries.map((summary, index) => (
                      <li
                        key={`${summary}-${index}`}
                        className="flex gap-2 text-[13px] leading-relaxed text-white/90"
                      >
                        <span className="mt-0.5 text-primary-3">•</span>
                        <span>{summary}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              <button
                type="button"
                onClick={() => setIsAiReportOpen(true)}
                className="h-10 w-full rounded-lg border border-white/10 bg-white/10 text-[13px] font-medium text-white transition-colors active:bg-white/20"
              >
                AI 종목 리포트 보러가기
              </button>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-[#EAB308]/30 bg-[#EAB308]/10 p-3 backdrop-blur-md">
              {renderIcon(icons.warning, "text-[#FACC15]", "h-4 w-4")}
              <p className="text-[12px] font-medium text-[#FEF9C3]">
                주의: 이번 주식은 변동성이 더 클 수 있습니다.
              </p>
            </div>
          </div>
        )}

        <div className="pointer-events-auto">
          <Button
            variant="primary"
            onClick={() => navigate(`/stock/${stockCode}`)}
            className="-mb-3 !bg-primary h-[42px] w-full gap-3 text-[17px] shadow-lg"
          >
            {renderIcon(icons.money, "text-white", "h-5 w-5")}
            종목 사러가기
          </Button>
        </div>
      </div>

      <div
        className="absolute right-4 bottom-24 z-20 flex flex-col items-center gap-6"
        onClick={stopClickPropagation}
      >
        <div className="relative mb-2">
          <button
            type="button"
            onClick={handleFollowToggle}
            className={`h-12 w-12 overflow-hidden rounded-full border-2 shadow-lg ${
              isFollowed ? "border-secondary" : "border-primary-2"
            }`}
          >
            {userProfileUrl ? (
              <img
                src={userProfileUrl}
                className="h-full w-full object-cover"
                alt="profile"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[linear-gradient(135deg,#7D7BEF_0%,#A3D46F_100%)]">
                <div className="h-5 w-5 rounded-full border-[3px] border-white/70" />
              </div>
            )}
          </button>
          <button
            onClick={handleFollowToggle}
            disabled={isFollowSubmitting}
            className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 transition-transform active:scale-95"
          >
            <div
              className={`flex h-6 w-6 items-center justify-center rounded-full border-2 ${
                isFollowed
                  ? "border-secondary bg-secondary"
                  : "border-primary-1 bg-primary-1"
              }`}
            >
              {renderIcon(
                isFollowed ? icons.followingDone : icons.following,
                "text-white",
                "h-3.5 w-3.5",
              )}
            </div>
          </button>
        </div>

        <div className="flex flex-col items-center">
          <button
            onClick={async () => {
              const res = await toggleShortformLike(id);
              if (res.data) {
                setIsLiked(res.data.liked);
                setLikeCount(res.data.likeCount);
              }
            }}
            className="flex h-12 w-12 items-center justify-center transition-transform active:scale-150"
          >
            {renderIcon(
              icons.like,
              isLiked ? "text-red-500" : "text-white",
              "h-7 w-7",
            )}
          </button>
          <span className="text-[13px] font-bold text-white drop-shadow-md">
            {likeCount}
          </span>
        </div>

        <div className="flex flex-col items-center">
          <button className="flex h-12 w-12 items-center justify-center transition-transform active:scale-90">
            {renderIcon(icons.share, "text-white", "h-7 w-7", {
              transform: "translateX(3.5px)",
            })}
          </button>
          <span className="text-[12px] font-bold tracking-tight text-white drop-shadow-md">
            공유하기
          </span>
        </div>

        <div className="flex flex-col items-center">
          <button
            className="flex h-12 w-12 items-center justify-center text-2xl text-white transition-transform active:scale-90"
            onClick={handleMuteToggle}
          >
            {playbackMuted ? (
              <svg
                width="33"
                height="33"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M18.75 13C18.75 12.5858 18.4142 12.25 18 12.25C17.5858 12.25 17.25 12.5858 17.25 13H18.75ZM14.4 19.6226L14.8903 19.055L14.8799 19.046L14.8692 19.0374L14.4 19.6226ZM13.4692 17.9149C13.146 17.6558 12.674 17.7077 12.4149 18.0308C12.1558 18.354 12.2077 18.826 12.5308 19.0851L13.4692 17.9149ZM8.49998 8.21974L8.49998 7.46974L8.49998 8.21974ZM14.6926 19.8753L15.1828 19.3077L14.6926 19.8753ZM10.0558 8.21973L10.0558 7.46973L10.0558 8.21973ZM11.8535 8.30077L15.1828 5.42467L14.2023 4.28956L10.8729 7.16565L11.8535 8.30077ZM8.49999 8.96974L10.0558 8.96973L10.0558 7.46973L8.49998 7.46974L8.49999 8.96974ZM6.75 14.0127V10.7197H5.25V14.0127H6.75ZM10.8 15.7627H8.5V17.2627H10.8V15.7627ZM17.25 14.5V18.3618H18.75V14.5H17.25ZM17.25 6.3706V9H18.75V6.3706H17.25ZM17.25 13V14.5H18.75V13H17.25ZM15.1828 19.3077L14.8903 19.055L13.9097 20.1901L14.2023 20.4428L15.1828 19.3077ZM14.8692 19.0374L13.4692 17.9149L12.5308 19.0851L13.9308 20.2077L14.8692 19.0374ZM5.25 14.0127C5.25 15.8076 6.70507 17.2627 8.5 17.2627V15.7627C7.5335 15.7627 6.75 14.9792 6.75 14.0127H5.25ZM8.49998 7.46974C6.70506 7.46975 5.25 8.92482 5.25 10.7197H6.75C6.75 9.75324 7.53349 8.96974 8.49999 8.96974L8.49998 7.46974ZM15.1828 5.42467C15.9927 4.72507 17.25 5.3004 17.25 6.3706H18.75C18.75 4.01615 15.984 2.75042 14.2023 4.28956L15.1828 5.42467ZM17.25 18.3618C17.25 19.432 15.9927 20.0073 15.1828 19.3077L14.2023 20.4428C15.984 21.982 18.75 20.7163 18.75 18.3618H17.25ZM10.8729 7.16565C10.6458 7.3618 10.3558 7.46972 10.0558 7.46973L10.0558 8.96973C10.7159 8.96972 11.3539 8.73228 11.8535 8.30077L10.8729 7.16565Z"
                  fill="white"
                />
                <path
                  d="M22 5L7 20"
                  stroke="white"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ) : (
              <svg
                width="30"
                height="30"
                viewBox="0 0 21 21"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M12.75 4.3706C12.75 2.65827 10.7384 1.73774 9.44256 2.85712L6.11317 5.73321C5.74988 6.04704 5.28583 6.21972 4.80576 6.21973L3.24998 6.21974C1.86928 6.21975 0.75 7.33903 0.75 8.71974V12.0127C0.75 13.3934 1.86929 14.5127 3.25 14.5127H4.8058C5.28587 14.5127 5.74993 14.6854 6.11322 14.9992L9.44256 17.8753C10.7384 18.9947 12.75 18.0741 12.75 16.3618V10.3662V4.3706Z"
                  stroke="white"
                  strokeWidth="1.5"
                />
                <path
                  d="M15.75 13.3672C16.3779 12.5315 16.75 11.4928 16.75 10.3672C16.75 9.24158 16.3779 8.20285 15.75 7.36719"
                  stroke="white"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <path
                  d="M17.75 16.3672C19.0058 14.6959 19.75 12.6184 19.75 10.3672C19.75 8.11598 19.0058 6.03851 17.75 4.36719"
                  stroke="white"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </button>
        </div>
      </div>

      <FeedAiReportModal
        open={isAiReportOpen}
        data={aiReportData}
        onClose={() => setIsAiReportOpen(false)}
        onInvestClick={() => {
          setIsAiReportOpen(false);
          navigate("/invest/holdings");
        }}
      />
    </div>
  );
});

export default FeedItem;
