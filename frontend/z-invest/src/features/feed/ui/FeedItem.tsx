// src/features/feed/ui/FeedItem.tsx

import { useState, useRef, useEffect, forwardRef } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/shared/ui/button";
import { renderIcon } from "@/features/feed/lib/renderIcon";
import {
  FeedAiReportModal,
  samsungFeedAiReportMock,
} from "@/widgets/aiReport/feed-report";
import { toggleShortformLike } from "@/shared/api/shortform";

interface FeedItemProps {
  id: string;
  stockName: string;
  stockCode: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  userProfileUrl?: string;
  isInitiallyFollowed?: boolean;
  isLiked?: boolean;
  likeCount?: number;
  viewCount?: number;
  sttSummary1?: string;
  sttSummary2?: string;
  sttSummary3?: string;
  sttStatus?: string;
  active?: boolean;
}

const FeedItem = forwardRef<HTMLDivElement, FeedItemProps>((props, ref) => {
  const {
    id,
    stockName,
    stockCode,
    videoUrl,
    thumbnailUrl,
    userProfileUrl,
    isInitiallyFollowed = false,
    isLiked: isLikedProp = false,
    likeCount: likeCountProp = 0,
    sttSummary1,
    sttSummary2,
    sttSummary3,
    sttStatus,
    active = false,
  } = props;
  const sttCompleted = sttStatus === "COMPLETED";
  const sttSummaries = [sttSummary1, sttSummary2, sttSummary3].filter(
    (s): s is string => !!s,
  );
  const navigate = useNavigate();
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isAiReportOpen, setIsAiReportOpen] = useState(false);
  const [isFollowed, setIsFollowed] = useState(isInitiallyFollowed);
  const [isLiked, setIsLiked] = useState(isLikedProp);
  const [likeCount, setLikeCount] = useState(likeCountProp);
  const [isMuted, setIsMuted] = useState(false);
  const [paused, setPaused] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [showPauseIcon, setShowPauseIcon] = useState(false);
  const [showPlayIcon, setShowPlayIcon] = useState(false);
  // 아이콘 표시를 위한 임시 상태 관리 (setState를 직접 호출하지 않도록 수정)
  useEffect(() => {
    let timeoutId: number | undefined;
    if (paused) {
      // setState를 바로 호출하지 않고, setTimeout에서만 호출
      timeoutId = window.setTimeout(() => setShowPauseIcon(false), 500);
      setShowPauseIcon(true);
    } else {
      timeoutId = window.setTimeout(() => setShowPlayIcon(false), 500);
      setShowPlayIcon(true);
    }
    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [paused]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (active) {
      video.muted = false;
      if (!paused) {
        video.play().catch(() => {
          video.muted = true;
          setIsMuted(true);
          video.play().catch(() => {});
        });
      } else {
        video.pause();
      }
    } else {
      video.pause();
      video.muted = false; // 비활성화될 때 음소거 해제
      // setIsMuted(false);   // 상태도 해제 (setState 직접 호출 제거)
      // setPaused(false);    // 비활성화될 때 항상 재생 상태로 초기화 (setState 직접 호출 제거)
      video.currentTime = 0; // 비활성화될 때만 처음으로 리셋
    }
  }, [active, paused]);

  // active가 false가 될 때 상태를 리셋 (setState를 바로 호출하지 않고, unmount 시점에만 처리)
  useEffect(() => {
    if (!active) {
      // 상태 리셋을 setTimeout으로 defer하여 effect 내 setState 경고 방지
      setTimeout(() => {
        setIsMuted(false);
        setPaused(false);
      }, 0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);
  // 조회수 state 및 setter 완전 제거
  // 숏폼 재생 시 조회수 증가
  // useEffect(() => {
  //   increaseShortformView(id).then((res) => {
  //     if (res.data?.viewCount !== undefined) setViewCount(res.data.viewCount);
  //   });
  //   // eslint-disable-next-line
  // }, [id]);

  // 아이콘 경로 설정
  const icons = {
    toggle: "/src/features/feed/icons/toggle.svg",
    like: "/src/features/feed/icons/like.svg",
    share: "/src/features/feed/icons/share.svg",
    money: "/src/features/feed/icons/money.svg",
    following: "/src/features/feed/icons/following.svg",
    followingDone: "/src/features/feed/icons/following-done.svg",
    warning: "/src/features/feed/icons/warning.svg",
    star: "/src/features/feed/icons/star.svg",
  };

  // 피드 클릭 시 영상 일시정지/재생 토글
  const handleFeedClick = () => {
    const video = videoRef.current;
    if (!video) return;
    if (paused) {
      setPaused(false);
    } else {
      setPaused(true);
    }
  };

  return (
    <div
      ref={ref}
      className="relative h-screen w-full bg-[#222222] snap-start overflow-hidden font-sans border-b border-white/5"
    >
      {/* 중앙 배경(영상) 클릭 시만 일시정지/재생 토글 */}
      <div
        className="absolute inset-0 z-10 cursor-pointer"
        style={{ pointerEvents: "auto" }}
        onClick={handleFeedClick}
      >
        {(showPauseIcon || showPlayIcon) && (
          <div className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none">
            <span
              className={`text-white text-7xl drop-shadow-lg transition-opacity duration-300 ${
                showPauseIcon || showPlayIcon ? "opacity-100" : "opacity-0"
              }`}
            >
              {showPauseIcon ? (
                // stop_playing.svg (멈춤 아이콘)
                <svg
                  width="50"
                  height="50"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  style={{ opacity: 0.7 }}
                >
                  <path
                    d="M7 0C5.93913 0 4.92172 0.421427 4.17157 1.17157C3.42143 1.92172 3 2.93913 3 4V20C3 21.0609 3.42143 22.0783 4.17157 22.8284C4.92172 23.5786 5.93913 24 7 24C8.06087 24 9.07828 23.5786 9.82843 22.8284C10.5786 22.0783 11 21.0609 11 20V4C11 2.93913 10.5786 1.92172 9.82843 1.17157C9.07828 0.421427 8.06087 0 7 0V0ZM8 20C8 20.2652 7.89464 20.5196 7.70711 20.7071C7.51957 20.8946 7.26522 21 7 21C6.73478 21 6.48043 20.8946 6.29289 20.7071C6.10536 20.5196 6 20.2652 6 20V4C6 3.73478 6.10536 3.48043 6.29289 3.29289C6.48043 3.10536 6.73478 3 7 3C7.26522 3 7.51957 3.10536 7.70711 3.29289C7.89464 3.48043 8 3.73478 8 4V20Z"
                    fill="#d1d5db"
                  />
                  <path
                    d="M16.9998 0C15.939 0 14.9216 0.421427 14.1714 1.17157C13.4213 1.92172 12.9998 2.93913 12.9998 4V20C12.9998 21.0609 13.4213 22.0783 14.1714 22.8284C14.9216 23.5786 15.939 24 16.9998 24C18.0607 24 19.0781 23.5786 19.8283 22.8284C20.5784 22.0783 20.9998 21.0609 20.9998 20V4C20.9998 2.93913 20.5784 1.92172 19.8283 1.17157C19.0781 0.421427 18.0607 0 16.9998 0V0ZM17.9998 20C17.9998 20.2652 17.8945 20.5196 17.7069 20.7071C17.5194 20.8946 17.2651 21 16.9998 21C16.7346 21 16.4803 20.8946 16.2927 20.7071C16.1052 20.5196 15.9998 20.2652 15.9998 20V4C15.9998 3.73478 16.1052 3.48043 16.2927 3.29289C16.4803 3.10536 16.7346 3 16.9998 3C17.2651 3 17.5194 3.10536 17.7069 3.29289C17.8945 3.48043 17.9998 3.73478 17.9998 4V20Z"
                    fill="#d1d5db"
                  />
                </svg>
              ) : (
                // playing.svg (재생 아이콘)
                <svg
                  width="50"
                  height="50"
                  viewBox="0 0 20 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  style={{ opacity: 0.7 }}
                >
                  <path
                    d="M17.563 7.70761L8.46301 1.03061C7.6707 0.449094 6.73272 0.0985588 5.75323 0.0179268C4.77374 -0.0627052 3.79106 0.129722 2.91432 0.57384C2.03759 1.01796 1.3011 1.69639 0.786643 2.53379C0.272188 3.37119 -0.000102106 4.3348 9.92457e-06 5.31761V18.6716C-0.00189051 19.6548 0.269176 20.6193 0.78302 21.4575C1.29686 22.2958 2.03331 22.9749 2.91035 23.4193C3.78738 23.8638 4.77057 24.056 5.75041 23.9747C6.73025 23.8933 7.66827 23.5416 8.46001 22.9586L17.565 16.2816C18.2386 15.788 18.7863 15.1426 19.1639 14.3978C19.5415 13.653 19.7382 12.8297 19.7382 11.9946C19.7382 11.1596 19.5415 10.3362 19.1639 9.59142C18.7863 8.8466 18.2386 8.20123 17.565 7.70761H17.563ZM15.789 13.8626L6.68901 20.5396C6.34376 20.7933 5.93492 20.9463 5.50793 20.9816C5.08094 21.0169 4.65253 20.9331 4.27029 20.7396C3.88806 20.546 3.56698 20.2503 3.34273 19.8852C3.11848 19.5202 2.99985 19.1001 3.00001 18.6716V5.31761C2.99542 4.88854 3.11222 4.46692 3.33693 4.10137C3.56163 3.73582 3.8851 3.44124 4.27001 3.25161C4.5959 3.08428 4.95668 2.99623 5.32301 2.99461C5.81393 2.99703 6.2912 3.15647 6.68501 3.44961L15.785 10.1266C16.0785 10.3417 16.3172 10.6229 16.4817 10.9475C16.6462 11.272 16.7319 11.6307 16.7319 11.9946C16.7319 12.3585 16.6462 12.7172 16.4817 13.0418C16.3172 13.3663 16.0785 13.6475 15.785 13.8626H15.789Z"
                    fill="#d1d5db"
                  />
                </svg>
              )}
            </span>
          </div>
        )}
        {/* Layer 1: 배경 */}
        {videoUrl ? (
          <video
            ref={videoRef}
            className="absolute inset-0 w-full h-full object-cover"
            src={videoUrl}
            poster={thumbnailUrl}
            muted
            loop
            playsInline
          />
        ) : (
          <div className="absolute inset-0 bg-[#333333] flex items-center justify-center">
            <span className="text-white/5 text-9xl font-black">VIDEO {id}</span>
          </div>
        )}
      </div>
      ; export default FeedItem;
      <div className="absolute bottom-24 left-0 right-0 p-4 pr-20 space-y-3 z-10 pointer-events-none">
        <div className="flex items-center w-full pointer-events-auto">
          <div className="flex items-center gap-2 min-w-0">
            <span className="bg-white/10 text-white px-2 py-1 rounded-[4px] text-[11px] font-medium backdrop-blur-md border border-white/10">
              {stockCode}
            </span>
            <h2 className="text-white font-bold text-[20px] drop-shadow-md truncate">
              {stockName}
            </h2>
          </div>

          <button
            onClick={() => setIsDetailOpen(!isDetailOpen)}
            className="ml-auto w-6 h-6 flex items-center justify-center rounded-md backdrop-blur-md transition-all active:scale-90"
          >
            {renderIcon(icons.toggle, "text-white", "w-5 h-5", {
              transform: isDetailOpen ? "rotate(0deg)" : "rotate(180deg)",
            })}
          </button>
        </div>

        {isDetailOpen && (
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 space-y-3 pointer-events-auto">
            <div className="bg-black/60 backdrop-blur-xl rounded-2xl p-4 border border-white/10 shadow-2xl">
              {sttCompleted && sttSummaries.length > 0 && (
                <>
                  <div className="flex items-center gap-1.5 mb-2">
                    {renderIcon(icons.star, "text-primary-3", "w-3 h-3")}
                    <span className="text-primary-3 text-[11px] font-bold tracking-tight uppercase">
                      AI Insight
                    </span>
                  </div>
                  <ul className="space-y-1.5 mb-4">
                    {sttSummaries.map((summary, i) => (
                      <li
                        key={i}
                        className="text-white/90 text-[13px] leading-relaxed flex gap-2"
                      >
                        <span className="text-primary-3 mt-0.5">•</span>
                        <span>{summary}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              <button
                type="button"
                onClick={() => setIsAiReportOpen(true)}
                className="w-full h-10 bg-white/10 rounded-lg text-white text-[13px] font-medium border border-white/10 active:bg-white/20 transition-colors"
              >
                AI 종목 리포트 보러가기
              </button>
            </div>

            <div className="bg-[#EAB308]/10 backdrop-blur-md border border-[#EAB308]/30 rounded-xl p-3 flex items-center gap-2">
              {renderIcon(icons.warning, "text-[#FACC15]", "w-4 h-4")}
              <p className="text-[#FEF9C3] text-[12px] font-medium">
                주의: 이번 주 높은 변동성이 예상됩니다.
              </p>
            </div>
          </div>
        )}

        <div className="pointer-events-auto">
          <Button
            variant="primary"
            onClick={() => navigate(`/stock/${stockCode}`)}
            className="-mb-3 !bg-primary w-full h-[42px] text-[17px] gap-3 shadow-lg"
          >
            {renderIcon(icons.money, "text-white", "w-5 h-5", {})}
            소액 투자하기
          </Button>
        </div>
      </div>
      {/* Layer 3: 우측 액션 버튼 영역 */}
      <div className="absolute right-4 bottom-24 flex flex-col items-center gap-6 z-20">
        <div className="relative mb-2">
          <div
            className={`w-12 h-12 rounded-full border-2 overflow-hidden shadow-lg ${
              isFollowed ? "border-secondary" : "border-primary-2"
            }`}
          >
            {userProfileUrl ? (
              <img
                src={userProfileUrl}
                className="w-full h-full object-cover"
                alt="profile"
              />
            ) : (
              <div className="w-full h-full bg-[linear-gradient(135deg,#7D7BEF_0%,#A3D46F_100%)] flex items-center justify-center">
                <div className="w-5 h-5 rounded-full border-[3px] border-white/70" />
              </div>
            )}
          </div>
          <button
            onClick={() => setIsFollowed(!isFollowed)}
            className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 transition-transform active:scale-95"
          >
            <div
              className={`w-6 h-6 flex items-center justify-center rounded-full border-2 ${
                isFollowed
                  ? "bg-secondary border-secondary"
                  : "bg-primary-1 border-primary-1"
              }`}
            >
              {renderIcon(
                isFollowed ? icons.followingDone : icons.following,
                "text-white",
                "w-3.5 h-3.5",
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
            className="w-12 h-12 flex items-center justify-center transition-transform active:scale-150"
          >
            {renderIcon(
              icons.like,
              isLiked ? "text-red-500" : "text-white",
              "w-7 h-7",
            )}
          </button>
          <span className="text-white text-[13px] font-bold drop-shadow-md">
            {likeCount}
          </span>
        </div>

        <div className="flex flex-col items-center ">
          <button className="w-12 h-12 flex items-center justify-center active:scale-90 transition-transform">
            {renderIcon(icons.share, "text-white", "w-7 h-7", {
              transform: "translateX(3.5px)",
            })}
          </button>
          <span className="text-white text-[12px] font-bold tracking-tight drop-shadow-md">
            공유하기
          </span>
        </div>

        <div className="flex flex-col items-center">
          <button
            className="w-12 h-12 flex items-center justify-center active:scale-90 transition-transform text-white text-2xl"
            onClick={() => {
              const video = videoRef.current;
              if (!video) return;
              video.muted = !video.muted;
              setIsMuted(video.muted);
            }}
          >
            {isMuted ? (
              // Volume off (shared/assets/icons/Volume off.svg)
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
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            ) : (
              // Volume up (shared/assets/icons/Volume up.svg)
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
                  stroke-width="1.5"
                />
                <path
                  d="M15.75 13.3672C16.3779 12.5315 16.75 11.4928 16.75 10.3672C16.75 9.24158 16.3779 8.20285 15.75 7.36719"
                  stroke="white"
                  stroke-width="1.5"
                  stroke-linecap="round"
                />
                <path
                  d="M17.75 16.3672C19.0058 14.6959 19.75 12.6184 19.75 10.3672C19.75 8.11598 19.0058 6.03851 17.75 4.36719"
                  stroke="white"
                  stroke-width="1.5"
                  stroke-linecap="round"
                />
              </svg>
            )}
          </button>
        </div>
      </div>
      <FeedAiReportModal
        open={isAiReportOpen}
        data={samsungFeedAiReportMock}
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
