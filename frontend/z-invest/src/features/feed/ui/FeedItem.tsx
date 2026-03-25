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
import { buildFeedAiReportData, FeedAiReportModal } from "@/widgets/aiReport/feed-report";
import { Button } from "@/shared/ui/button";
import { toggleShortformLike, increaseShortformView } from "@/shared/api/shortform";
import { followUser, unfollowUser } from "@/shared/api/profile";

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
          {playbackIndicator === "pause" ? (
            <svg className="h-14 w-14 opacity-80" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M7 0C5.93913 0 4.92172 0.421427 4.17157 1.17157C3.42143 1.92172 3 2.93913 3 4V20C3 21.0609 3.42143 22.0783 4.17157 22.8284C4.92172 23.5786 5.93913 24 7 24C8.06087 24 9.07828 23.5786 9.82843 22.8284C10.5786 22.0783 11 21.0609 11 20V4C11 2.93913 10.5786 1.92172 9.82843 1.17157C9.07828 0.421427 8.06087 0 7 0ZM8 20C8 20.2652 7.89464 20.5196 7.70711 20.7071C7.51957 20.8946 7.26522 21 7 21C6.73478 21 6.48043 20.8946 6.29289 20.7071C6.10536 20.5196 6 20.2652 6 20V4C6 3.73478 6.10536 3.48043 6.29289 3.29289C6.48043 3.10536 6.73478 3 7 3C7.26522 3 7.51957 3.10536 7.70711 3.29289C7.89464 3.48043 8 3.73478 8 4V20Z" fill="white"/>
              <path d="M16.9998 0C15.939 0 14.9216 0.421427 14.1714 1.17157C13.4213 1.92172 12.9998 2.93913 12.9998 4V20C12.9998 21.0609 13.4213 22.0783 14.1714 22.8284C14.9216 23.5786 15.939 24 16.9998 24C18.0607 24 19.0781 23.5786 19.8283 22.8284C20.5784 22.0783 20.9998 21.0609 20.9998 20V4C20.9998 2.93913 20.5784 1.92172 19.8283 1.17157C19.0781 0.421427 18.0607 0 16.9998 0ZM17.9998 20C17.9998 20.2652 17.8945 20.5196 17.7069 20.7071C17.5194 20.8946 17.2651 21 16.9998 21C16.7346 21 16.4803 20.8946 16.2927 20.7071C16.1052 20.5196 15.9998 20.2652 15.9998 20V4C15.9998 3.73478 16.1052 3.48043 16.2927 3.29289C16.4803 3.10536 16.7346 3 16.9998 3C17.2651 3 17.5194 3.10536 17.7069 3.29289C17.8945 3.48043 17.9998 3.73478 17.9998 4V20Z" fill="white"/>
            </svg>
          ) : (
            <svg className="h-14 w-14 opacity-80" viewBox="0 0 20 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M17.563 7.70761L8.46301 1.03061C7.6707 0.449094 6.73272 0.0985588 5.75323 0.0179268C4.77374 -0.0627052 3.79106 0.129722 2.91432 0.57384C2.03759 1.01796 1.3011 1.69639 0.786643 2.53379C0.272188 3.37119 -0.000102106 4.3348 9.92457e-06 5.31761V18.6716C-0.00189051 19.6548 0.269176 20.6193 0.78302 21.4575C1.29686 22.2958 2.03331 22.9749 2.91035 23.4193C3.78738 23.8638 4.77057 24.056 5.75041 23.9747C6.73025 23.8933 7.66827 23.5416 8.46001 22.9586L17.565 16.2816C18.2386 15.788 18.7863 15.1426 19.1639 14.3978C19.5415 13.653 19.7382 12.8297 19.7382 11.9946C19.7382 11.1596 19.5415 10.3362 19.1639 9.59142C18.7863 8.8466 18.2386 8.20123 17.565 7.70761H17.563ZM15.789 13.8626L6.68901 20.5396C6.34376 20.7933 5.93492 20.9463 5.50793 20.9816C5.08094 21.0169 4.65253 20.9331 4.27029 20.7396C3.88806 20.546 3.56698 20.2503 3.34273 19.8852C3.11848 19.5202 2.99985 19.1001 3.00001 18.6716V5.31761C2.99542 4.88854 3.11222 4.46692 3.33693 4.10137C3.56163 3.73582 3.8851 3.44124 4.27001 3.25161C4.5959 3.08428 4.95668 2.99623 5.32301 2.99461C5.81393 2.99703 6.2912 3.15647 6.68501 3.44961L15.785 10.1266C16.0785 10.3417 16.3172 10.6229 16.4817 10.9475C16.6462 11.272 16.7319 11.6307 16.7319 11.9946C16.7319 12.3585 16.6462 12.7172 16.4817 13.0418C16.3172 13.3663 16.0785 13.6475 15.785 13.8626H15.789Z" fill="white"/>
            </svg>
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
            <svg
              className="h-5 w-5 transition-transform"
              style={{ transform: isDetailOpen ? "rotate(0deg)" : "rotate(180deg)" }}
              viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M20 5C20 2.23858 17.7614 -2.66948e-08 15 -5.96244e-08L5 -1.78873e-07C2.23858 -2.11803e-07 2.11803e-07 2.23858 1.78873e-07 5L5.96244e-08 15C2.66948e-08 17.7614 2.23858 20 5 20L15 20C17.7614 20 20 17.7614 20 15L20 5ZM13.5303 8.46973C13.8232 8.76262 13.8232 9.23738 13.5303 9.53027L11.2373 11.8232C10.5539 12.5066 9.44609 12.5066 8.7627 11.8232L6.46973 9.53027C6.17683 9.23738 6.17683 8.76262 6.46973 8.46973C6.76262 8.17683 7.23738 8.17683 7.53027 8.46973L9.82324 10.7627C9.92085 10.8602 10.0791 10.8602 10.1768 10.7627L12.4697 8.46973C12.7626 8.17683 13.2374 8.17683 13.5303 8.46973Z" fill="white"/>
            </svg>
          </button>
        </div>

        {isDetailOpen && (
          <div className="pointer-events-auto space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="rounded-2xl border border-white/10 bg-black/60 p-4 shadow-2xl backdrop-blur-xl">
              {sttCompleted && sttSummaries.length > 0 && (
                <>
                  <div className="mb-2 flex items-center gap-1.5">
                    <svg className="h-3 w-3" viewBox="0 0 13 13" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M10.5 4.66667L9.77083 3.0625L8.16667 2.33333L9.77083 1.60417L10.5 0L11.2292 1.60417L12.8333 2.33333L11.2292 3.0625L10.5 4.66667ZM10.5 12.8333L9.77083 11.2292L8.16667 10.5L9.77083 9.77083L10.5 8.16667L11.2292 9.77083L12.8333 10.5L11.2292 11.2292L10.5 12.8333ZM4.66667 11.0833L3.20833 7.875L0 6.41667L3.20833 4.95833L4.66667 1.75L6.125 4.95833L9.33333 6.41667L6.125 7.875L4.66667 11.0833ZM4.66667 8.25417L5.25 7L6.50417 6.41667L5.25 5.83333L4.66667 4.57917L4.08333 5.83333L2.82917 6.41667L4.08333 7L4.66667 8.25417Z" fill="#7777DD"/>
                    </svg>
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
                {aiReportData.ctaText}
              </button>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-[#EAB308]/30 bg-[#EAB308]/10 p-3 backdrop-blur-md">
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 13 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M0 11.0833L6.41667 0L12.8333 11.0833H0ZM2.0125 9.91667H10.8208L6.41667 2.33333L2.0125 9.91667ZM6.41667 9.33333C6.58194 9.33333 6.72049 9.27743 6.83229 9.16562C6.9441 9.05382 7 8.91528 7 8.75C7 8.58472 6.9441 8.44618 6.83229 8.33438C6.72049 8.22257 6.58194 8.16667 6.41667 8.16667C6.25139 8.16667 6.11285 8.22257 6.00104 8.33438C5.88924 8.44618 5.83333 8.58472 5.83333 8.75C5.83333 8.91528 5.88924 9.05382 6.00104 9.16562C6.11285 9.27743 6.25139 9.33333 6.41667 9.33333ZM5.83333 7.58333H7V4.66667H5.83333V7.58333Z" fill="#FACC15"/>
              </svg>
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
            <svg className="h-5 w-5" viewBox="0 0 19 14" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M10.8333 7.5C10.1389 7.5 9.54861 7.25694 9.0625 6.77083C8.57639 6.28472 8.33333 5.69444 8.33333 5C8.33333 4.30556 8.57639 3.71528 9.0625 3.22917C9.54861 2.74306 10.1389 2.5 10.8333 2.5C11.5278 2.5 12.1181 2.74306 12.6042 3.22917C13.0903 3.71528 13.3333 4.30556 13.3333 5C13.3333 5.69444 13.0903 6.28472 12.6042 6.77083C12.1181 7.25694 11.5278 7.5 10.8333 7.5ZM5 10C4.54167 10 4.14931 9.83681 3.82292 9.51042C3.49653 9.18403 3.33333 8.79167 3.33333 8.33333V1.66667C3.33333 1.20833 3.49653 0.815972 3.82292 0.489583C4.14931 0.163194 4.54167 0 5 0H16.6667C17.125 0 17.5174 0.163194 17.8438 0.489583C18.1701 0.815972 18.3333 1.20833 18.3333 1.66667V8.33333C18.3333 8.79167 18.1701 9.18403 17.8438 9.51042C17.5174 9.83681 17.125 10 16.6667 10H5ZM6.66667 8.33333H15C15 7.875 15.1632 7.48264 15.4896 7.15625C15.816 6.82986 16.2083 6.66667 16.6667 6.66667V3.33333C16.2083 3.33333 15.816 3.17014 15.4896 2.84375C15.1632 2.51736 15 2.125 15 1.66667H6.66667C6.66667 2.125 6.50347 2.51736 6.17708 2.84375C5.85069 3.17014 5.45833 3.33333 5 3.33333V6.66667C5.45833 6.66667 5.85069 6.82986 6.17708 7.15625C6.50347 7.48264 6.66667 7.875 6.66667 8.33333ZM15.8333 13.3333H1.66667C1.20833 13.3333 0.815972 13.1701 0.489583 12.8438C0.163194 12.5174 0 12.125 0 11.6667V2.5H1.66667V11.6667H15.8333V13.3333ZM5 8.33333V1.66667V8.33333Z" fill="white"/>
            </svg>
            소액 투자하기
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
              {isFollowed ? (
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M6 12.5L10 16.5L18 8.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              ) : (
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 6V18" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                  <path d="M6 12H18" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                </svg>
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
            <svg className="h-7 w-7" viewBox="0 0 24 22" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M11.6667 21.4083L9.975 19.8917C8.01111 18.1222 6.3875 16.5958 5.10417 15.3125C3.82083 14.0292 2.8 12.8771 2.04167 11.8562C1.28333 10.8354 0.753472 9.89722 0.452083 9.04167C0.150694 8.18611 0 7.31111 0 6.41667C0 4.58889 0.6125 3.0625 1.8375 1.8375C3.0625 0.6125 4.58889 0 6.41667 0C7.42778 0 8.39028 0.213889 9.30417 0.641667C10.2181 1.06944 11.0056 1.67222 11.6667 2.45C12.3278 1.67222 13.1153 1.06944 14.0292 0.641667C14.9431 0.213889 15.9056 0 16.9167 0C18.7444 0 20.2708 0.6125 21.4958 1.8375C22.7208 3.0625 23.3333 4.58889 23.3333 6.41667C23.3333 7.31111 23.1826 8.18611 22.8813 9.04167C22.5799 9.89722 22.05 10.8354 21.2917 11.8562C20.5333 12.8771 19.5125 14.0292 18.2292 15.3125C16.9458 16.5958 15.3222 18.1222 13.3583 19.8917L11.6667 21.4083Z" fill={isLiked ? "#EF4444" : "white"}/>
            </svg>
          </button>
          <span className="text-[13px] font-bold text-white drop-shadow-md">
            {likeCount}
          </span>
        </div>

        <div className="flex flex-col items-center">
          <button className="flex h-12 w-12 items-center justify-center transition-transform active:scale-90">
            <svg className="h-7 w-7" style={{ transform: "translateX(3.5px)" }} viewBox="0 0 19 25" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M2.33333 24.5C1.69167 24.5 1.14236 24.2715 0.685417 23.8146C0.228472 23.3576 0 22.8083 0 22.1667V10.5C0 9.85833 0.228472 9.30903 0.685417 8.85208C1.14236 8.39514 1.69167 8.16667 2.33333 8.16667H5.83333V10.5H2.33333V22.1667H16.3333V10.5H12.8333V8.16667H16.3333C16.975 8.16667 17.5243 8.39514 17.9813 8.85208C18.4382 9.30903 18.6667 9.85833 18.6667 10.5V22.1667C18.6667 22.8083 18.4382 23.3576 17.9813 23.8146C17.5243 24.2715 16.975 24.5 16.3333 24.5H2.33333ZM8.16667 17.5V4.4625L6.3 6.32917L4.66667 4.66667L9.33333 0L14 4.66667L12.3667 6.32917L10.5 4.4625V17.5H8.16667Z" fill="white"/>
            </svg>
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
          navigate(`/stock/${stockCode}`);
        }}
      />
    </div>
  );
});

export default FeedItem;
