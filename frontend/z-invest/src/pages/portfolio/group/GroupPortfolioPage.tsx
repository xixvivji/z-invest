import { Header } from "@/widgets/header/Header";

type PortfolioAsset = {
  id: string;
  name: string;
  holdingText: string;
  amount: number;
  changeText: string;
  changeClassName: string;
  iconToneClassName: string;
  icon: "plane" | "apple" | "cash";
};

const summary = {
  dday: "D-45",
  subtitle: "여행 자금 모으기",
  title: "제주도 푸른밤 여행 🍊",
  totalValue: 1_578_000,
  totalRate: "+5.2%",
  principal: 1_500_000,
  profit: 78_000,
};

const assets: PortfolioAsset[] = [
  {
    id: "korean-air",
    name: "대한항공",
    holdingText: "24주 보유",
    amount: 524_000,
    changeText: "+12.4% (₩58,000)",
    changeClassName: "text-[#F06767]",
    iconToneClassName: "bg-[#EEF5FF] text-[#72A9FF]",
    icon: "plane",
  },
  {
    id: "apple",
    name: "애플 (Apple)",
    holdingText: "3주 보유",
    amount: 685_000,
    changeText: "-2.1% (₩14,000)",
    changeClassName: "text-[#5D8DFF]",
    iconToneClassName: "bg-[#F3F5F8] text-[#98A2B3]",
    icon: "apple",
  },
  {
    id: "cash",
    name: "현금 (CMA)",
    holdingText: "연 3.5% 수익률",
    amount: 369_000,
    changeText: "+₩1,240",
    changeClassName: "text-[#F06767]",
    iconToneClassName: "bg-[#F0FAF4] text-[#78C49A]",
    icon: "cash",
  },
];

const cardShadowClass = "shadow-[0_4px_15px_rgba(0,0,0,0.05)]";

function formatKRW(value: number) {
  return `₩${new Intl.NumberFormat("ko-KR").format(value)}`;
}

function PlaneIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-6 w-6"
      aria-hidden="true"
    >
      <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5Z" />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-6 w-6"
      aria-hidden="true"
    >
      <path d="M20 18c1.1 0 1.99-.9 1.99-2L22 6c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2H0v2h24v-2h-4ZM4 6h16v10H4V6Z" />
    </svg>
  );
}

function CashIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-6 w-6"
      aria-hidden="true"
    >
      <path d="M21 18H3c-1.1 0-2-.9-2-2V8c0-1.1.9-2 2-2h18c1.1 0 2 .9 2 2v8c0 1.1-.9 2-2 2ZM3 8v8h18V8H3Zm11 6c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2Z" />
    </svg>
  );
}

function RefreshIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 0 0 4.582 9M9 9H4m16 11v-5h-.581m0 0a8.003 8.003 0 0 1-15.357-2M15 15h4.419" />
    </svg>
  );
}

function AddIcon() {
  return (
    <span className="text-[18px] leading-none" aria-hidden="true">
      ⊕
    </span>
  );
}

function AssetIcon({ icon }: { icon: PortfolioAsset["icon"] }) {
  if (icon === "plane") {
    return <PlaneIcon />;
  }

  if (icon === "apple") {
    return <AppleIcon />;
  }

  return <CashIcon />;
}

const GroupPortfolioPage = () => {
  return (
    <>
      <Header
        title="포트폴리오 상세"
        borderColor="border-[#E3E7EF]"
        backgroundClass="bg-[rgba(244,246,249,0.82)] backdrop-blur-md"
      />

      <div className="min-h-screen bg-[#F4F6F9] pb-[calc(env(safe-area-inset-bottom,0px)+88px)]">
        <main className="mx-auto w-full max-w-[480px] px-5 pb-8 pt-[65px]">
          <section className="px-1 pb-4">
            <div className="mb-1 flex items-center gap-2">
              <span className="rounded-full bg-[#EEF2FF] px-2 py-0.5 text-[12px] font-bold text-[#6674F4]">
                {summary.dday}
              </span>
              <span className="text-[14px] font-medium text-[#A0A8B8]">
                {summary.subtitle}
              </span>
            </div>

            <h2 className="text-[28px] font-normal tracking-[-0.04em] text-[#242B3D]">
              {summary.title}
            </h2>
          </section>

          <section className="mb-8">
            <article
              className={`rounded-[24px] bg-white p-6 ${cardShadowClass}`}
              aria-label="포트폴리오 요약"
            >
              <div>
                <p className="mb-1 text-[14px] font-medium text-[#A0A8B8]">
                  총 자산 평가액
                </p>

                <div className="flex items-end gap-2">
                  <span className="text-[32px] font-semibold tracking-[-0.04em] text-[#111827]">
                    {formatKRW(summary.totalValue)}
                  </span>
                  <span className="mb-1 inline-flex items-center rounded-full bg-[#FFF1F1] px-2 py-0.5 text-[13px] font-normal text-[#F06767]">
                    {summary.totalRate}
                  </span>
                </div>
              </div>

              <div className="mb-4 mt-4 space-y-2 border-t border-[#F0F2F5] pt-4">
                <div className="flex items-center justify-between text-[14px]">
                  <span className="text-[#A0A8B8]">투자 원금</span>
                  <span className="font-bold text-[#242B3D]">
                    {formatKRW(summary.principal)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[14px]">
                  <span className="text-[#A0A8B8]">총 평가손익</span>
                  <span className="font-bold text-[#F06767]">
                    +{formatKRW(summary.profit)}
                  </span>
                </div>
              </div>

              <div className="mt-6 h-[80px]">
                <svg
                  className="h-full w-full text-secondary"
                  viewBox="0 0 300 80"
                  aria-hidden="true"
                >
                  <path
                    d="M0,70 Q40,75 75,50 T150,60 T225,30 T300,40 L300,80 L0,80 Z"
                    fill="currentColor"
                    opacity="0.14"
                  />
                  <path
                    d="M0,70 Q40,75 75,50 T150,60 T225,30 T300,40"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <circle cx="300" cy="40" r="4" fill="currentColor" />
                </svg>
              </div>
            </article>
          </section>

          <section className="mb-8">
            <div className="mb-4 flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <h3 className="text-[18px] font-bold text-[#242B3D]">
                  보유 자산
                </h3>
                <span className="text-[18px] font-bold text-[#7C78E8]">
                  {assets.length}
                </span>
              </div>

              <button
                type="button"
                className="flex items-center text-[14px] font-medium text-[#A0A8B8]"
                aria-label="자산 추가"
              >
                자산 추가
                <span className="ml-1">
                  <AddIcon />
                </span>
              </button>
            </div>

            <div className="space-y-3">
              {assets.map((asset) => (
                <article
                  key={asset.id}
                  className={`flex items-center rounded-[24px] bg-white px-4 py-3 ${cardShadowClass}`}
                >
                  <div
                    className={`mr-4 flex h-12 w-12 items-center justify-center rounded-full ${asset.iconToneClassName}`}
                  >
                    <AssetIcon icon={asset.icon} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[16px] font-normal text-[#242B3D]">
                      {asset.name}
                    </p>
                    <p className="mt-0.01 text-[12px] text-[#A0A8B8]">
                      {asset.holdingText}
                    </p>
                  </div>

                  <div className="ml-4 text-right">
                    <p className="text-[16px] font-bold text-[#242B3D]">
                      {formatKRW(asset.amount)}
                    </p>
                    <p
                      className={`mt-0.001 text-[12px] ${asset.changeClassName}`}
                    >
                      {asset.changeText}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section>
            <h3 className="mb-3 px-1 text-[14px] font-medium text-[#A0A8B8]">
              최근 포트폴리오 변동
            </h3>

            <article
              className={`flex items-center rounded-[24px] bg-white px-5 py-2 ${cardShadowClass}`}
            >
              <div className="mr-3 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-[#F4F6F9] text-[#A0A8B8]">
                <RefreshIcon />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[14px] leading-relaxed text-[#667085]">
                  민수님이{" "}
                  <span className="font-bold text-[#242B3D]">대한항공</span>{" "}
                  2주를 추가 매수했습니다.
                </p>
              </div>

              <span className="ml-2 whitespace-nowrap text-[12px] text-[#D0D5DD]">
                2시간 전
              </span>
            </article>
          </section>
        </main>
      </div>
    </>
  );
};

export default GroupPortfolioPage;
