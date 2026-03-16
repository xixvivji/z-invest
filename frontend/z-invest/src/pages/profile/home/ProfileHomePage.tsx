import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import bankAddressIcon from "@/shared/assets/icons/bank_address.svg";
import sendIcon from "@/shared/assets/icons/Send.svg";
import FeedCard from "@/shared/ui/feed-card/FeedCard";

type TabId = "mine" | "liked";

type ShortCard = {
  id: string;
  views: string;
  thumbnail: string;
  title: string;
  author: string;
  authorImage: string;
  price: string;
  status: "up" | "down" | "same";
};

const shortTabs: { id: TabId; label: string }[] = [
  { id: "mine", label: "내 숏폼" },
  { id: "liked", label: "좋아요한 영상" },
];

const myShorts: ShortCard[] = [
  {
    id: "mine-1",
    views: "120K",
    thumbnail: "/images/thumb1.png",
    title: "삼성전자 장기투자 전략 공개",
    author: "주식요정",
    authorImage: "/images/profile1.png",
    price: "78,500",
    status: "up",
  },
  {
    id: "mine-2",
    views: "86K",
    thumbnail: "/images/thumb1.png",
    title: "반도체 반등 타이밍 지금일까?",
    author: "차트헌터",
    authorImage: "/images/profile1.png",
    price: "132,000",
    status: "same",
  },
  {
    id: "mine-3",
    views: "41K",
    thumbnail: "/images/thumb1.png",
    title: "2차전지 조정장 대응법",
    author: "투자메이트",
    authorImage: "/images/profile1.png",
    price: "245,500",
    status: "down",
  },
  {
    id: "mine-4",
    views: "22K",
    thumbnail: "/images/thumb1.png",
    title: "배당주 포트폴리오 구성 팁",
    author: "배당연구소",
    authorImage: "/images/profile1.png",
    price: "51,200",
    status: "up",
  },
];

const likedShorts: ShortCard[] = [
  {
    id: "liked-1",
    views: "98K",
    thumbnail: "/images/thumb1.png",
    title: "미국 증시 체크포인트 3가지",
    author: "월가브리핑",
    authorImage: "/images/profile1.png",
    price: "604.10",
    status: "up",
  },
  {
    id: "liked-2",
    views: "73K",
    thumbnail: "/images/thumb1.png",
    title: "카카오 실적 이후 주가 전망",
    author: "실적체커",
    authorImage: "/images/profile1.png",
    price: "39,850",
    status: "down",
  },
  {
    id: "liked-3",
    views: "54K",
    thumbnail: "/images/thumb1.png",
    title: "ETF로 시작하는 분산 투자",
    author: "ETF가이드",
    authorImage: "/images/profile1.png",
    price: "12,430",
    status: "same",
  },
  {
    id: "liked-4",
    views: "19K",
    thumbnail: "/images/thumb1.png",
    title: "오늘 시장에서 볼 섹터는?",
    author: "오프닝벨",
    authorImage: "/images/profile1.png",
    price: "88,000",
    status: "up",
  },
];

const ProfileHomePage = () => {
  const [activeTab, setActiveTab] = useState<TabId>("mine");
  const [profileImageUrl, setProfileImageUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const shortCards = activeTab === "mine" ? myShorts : likedShorts;

  useEffect(() => {
    return () => {
      if (profileImageUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(profileImageUrl);
      }
    };
  }, [profileImageUrl]);

  const handleProfileImageChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (profileImageUrl?.startsWith("blob:")) {
      URL.revokeObjectURL(profileImageUrl);
    }

    const nextImageUrl = URL.createObjectURL(file);
    setProfileImageUrl(nextImageUrl);
    event.target.value = "";
  };

  return (
    <section className="min-h-[calc(100vh-80px)] bg-white pb-[calc(104px+env(safe-area-inset-bottom))]">
      <div className="mx-auto max-w-[420px] space-y-7 px-5 py-6">
        <section className="flex flex-col items-center pt-1">
          <div className="relative">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="block rounded-full"
              aria-label="프로필 사진 변경"
            >
              <div className="h-24 w-24 rounded-full bg-[linear-gradient(135deg,#4C47EE_0%,#B79AF2_100%)] p-[3px] shadow-[0_14px_28px_rgba(76,71,238,0.16)]">
                <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[#d7c8bb]">
                  {profileImageUrl ? (
                    <img
                      src={profileImageUrl}
                      alt="프로필 사진"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="h-12 w-12 border-[4px] border-[#e6dfd8] bg-[#f0eeea] shadow-inner" />
                  )}
                </div>
              </div>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleProfileImageChange}
              className="hidden"
            />
            {/* <div className="absolute bottom-1 right-0 flex h-7 w-7 items-center justify-center rounded-full border-[3px] border-white bg-[#1c2237] text-[11px] font-extrabold text-white shadow-lg">
              Z
            </div> */}
          </div>

          <h2 className="mt-4 text-[30px] font-semibold tracking-[-0.04em] text-[#1d2033]">
            김투자
          </h2>
          <p className="mt-0 text-[15px] font-medium text-[#7d8293]">
            @kim_invest
          </p>

          <Link
            to="/profile/edit"
            className="mt-5 inline-flex h-10 min-w-[124px] items-center justify-center rounded-full bg-gray-100 px-6 text-[13px] font-bold text-[#2a2d40] shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]"
          >
            프로필 편집
          </Link>
        </section>

        <section className="grid grid-cols-2 gap-3">
          <article className="rounded-[22px] border border-[#e2e3e8] bg-white px-6 py-4 text-center shadow-[0_10px_18px_rgba(40,42,59,0.04)]">
            <p className="text-[22px] font-extrabold tracking-[-0.03em] text-primary">
              1,200
            </p>
            <p className="mt-2 text-[12px] font-semibold text-[#8e92a1]">
              팔로워
            </p>
          </article>
          <article className="rounded-[22px] border border-[#e2e3e8] bg-white px-6 py-4 text-center shadow-[0_10px_18px_rgba(40,42,59,0.04)]">
            <p className="text-[22px] font-extrabold tracking-[-0.03em] text-[#1d2033]">
              345
            </p>
            <p className="mt-2 text-[12px] font-semibold text-[#8e92a1]">
              팔로잉
            </p>
          </article>
        </section>

        <section>
          <div className="rounded-[22px] bg-[linear-gradient(135deg,#A9DE71_0%,#8F9CF7_100%)] p-[1px] shadow-[0_16px_30px_rgba(118,125,190,0.10)]">
            <div className="rounded-[21px] bg-[linear-gradient(135deg,#f6fbef_0%,#f2f7f3_40%,#eef2ff_100%)] px-5 py-4">
              <div className="flex items-center gap-2">
                <h3 className="text-[17px] font-bold tracking-[-0.03em] text-[#202336]">
                  Z맘대로
                </h3>
                <span className="rounded-full bg-secondary-2/30 px-2 py-1 text-[10px] font-bold text-secondary">
                  주계좌
                </span>
              </div>
              <p className="mt-3 text-[13px] font-medium text-[#8e92a1]">
                110-123-***789
              </p>
              <p className="mt-4 text-[20px] font-extrabold tracking-[-0.03em] text-[#1d2033]">
                ₩1,500,000
              </p>
            </div>
          </div>

          <div className="mt-3 flex justify-end gap-2">
            <Link
              to="/account/manage"
              className="flex h-7 items-center gap-1 rounded-full bg-[#F3F1FF] px-3 text-xs font-medium text-primary"
            >
              <img
                src={bankAddressIcon}
                alt=""
                aria-hidden="true"
                className="h-3.5 w-3.5 object-contain"
              />
              계좌 관리
            </Link>
            <Link
              to="/transfer/select"
              className="flex h-7 items-center gap-1 rounded-full bg-[#F4FAEA] px-3 text-xs font-medium text-secondary"
            >
              <img
                src={sendIcon}
                alt=""
                aria-hidden="true"
                className="h-3.5 w-3.5 object-contain"
              />
              이체 하기
            </Link>
          </div>
        </section>

        <section className="space-y-3">
          <h3 className="text-[20px] font-bold tracking-[-0.04em] text-[#1d2033]">
            투자 성향
          </h3>

          <article className="rounded-[22px] bg-[linear-gradient(135deg,#f6fbef_0%,#f2f7f3_40%,#eef2ff_100%)] px-4 py-5 shadow-[0_12px_24px_rgba(76,71,238,0.05)]">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#6b67ef] shadow-sm">
                <span className="text-[14px] font-extrabold">↗</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="text-[17px] font-extrabold tracking-[-0.03em] text-[#2a2d40]">
                    성장주 매니아
                  </h4>
                </div>
                <p className="mt-3 text-[13px] leading-6 text-[#585d6d]">
                  최근 3개월 AI 분석 결과, 높은 수익률을 선호하는 적극적인 투자
                  성향을 보입니다.
                </p>
                <Link
                  to="/investment-test/result"
                  className="mt-4 inline-flex items-center text-[13px] font-bold text-[#6b67ef]"
                >
                  자세히 보기
                  <span className="ml-1 text-base">›</span>
                </Link>
              </div>
            </div>
          </article>
        </section>

        <section className="space-y-4">
          <div className="rounded-full bg-[#e6e7eb] p-1">
            <div className="grid grid-cols-2 gap-1">
              {shortTabs.map((tab) => {
                const isActive = tab.id === activeTab;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`h-10 rounded-full text-[13px] font-bold transition ${
                      isActive
                        ? "bg-white text-[#1d2033] shadow-[0_6px_16px_rgba(34,38,57,0.08)]"
                        : "text-[#7f8493]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {shortCards.map((card) => (
              <FeedCard
                key={card.id}
                thumbnail={card.thumbnail}
                title={card.title}
                author={card.author}
                authorImage={card.authorImage}
                views={card.views}
                price={card.price}
                status={card.status}
              />
            ))}
          </div>
        </section>
      </div>
    </section>
  );
};

export default ProfileHomePage;
