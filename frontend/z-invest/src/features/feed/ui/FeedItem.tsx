// src/features/feed/ui/FeedItem.tsx

import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/shared/ui/button";
import { renderIcon } from "@/features/feed/lib/renderIcon";
import {
  buildFeedAiReportData,
  FeedAiReportModal,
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
}

const FeedItem = ({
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
}: FeedItemProps) => {
  const sttCompleted = sttStatus === "COMPLETED";
  const sttSummaries = [sttSummary1, sttSummary2, sttSummary3].filter(
    (s): s is string => !!s,
  );
  const aiReportData = buildFeedAiReportData({
    videoSummaries: sttSummaries,
    sttStatus,
  });
  const navigate = useNavigate();
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isAiReportOpen, setIsAiReportOpen] = useState(false);
  const [isFollowed, setIsFollowed] = useState(isInitiallyFollowed);
  const [isLiked, setIsLiked] = useState(isLikedProp);
  const [likeCount, setLikeCount] = useState(likeCountProp);
  const [isMuted, setIsMuted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = false;
    video.play().catch(() => {
      video.muted = true;
      setIsMuted(true);
      video.play().catch(() => {});
    });
  }, []);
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

  return (
    <div className="relative h-screen w-full bg-[#222222] snap-start overflow-hidden font-sans border-b border-white/5">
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

      {/* Layer 2: 하단 정보 영역*/}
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
            {isMuted ? "🔇" : "🔊"}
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
};

export default FeedItem;
