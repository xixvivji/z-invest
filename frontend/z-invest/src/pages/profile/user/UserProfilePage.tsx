import { useState } from "react";
import PlayIcon from "@/shared/assets/icons/play.svg";
import { myShorts } from "@/pages/profile/model/profileShortsData";

type TabId = "feed" | "portfolio";
type ChartRange = "1일" | "1주" | "1달";

type AllocationItem = {
  label: string;
  percent: number;
  color: string;
};

type HoldingItem = {
  id: string;
  name: string;
  holdingInfo: string;
  amount: string;
  changeText: string;
  changeTone: "positive" | "negative";
  icon: string;
  iconClassName: string;
};

const chartRanges: ChartRange[] = ["1일", "1주", "1달"];

const chartPaths: Record<ChartRange, string> = {
  "1일": "M0,35 Q10,32 20,38 T40,25 T60,20 T80,10 T100,5",
  "1주": "M0,34 Q12,28 20,30 T40,22 T60,18 T80,12 T100,9",
  "1달": "M0,36 Q12,34 20,30 T40,24 T60,16 T80,12 T100,7",
};

const allocationItems: AllocationItem[] = [
  { label: "주식", percent: 60, color: "#4137E5" },
  { label: "현금", percent: 30, color: "#6285FF" },
  { label: "ETF", percent: 10, color: "#D9A64B" },
];

const userHoldings: HoldingItem[] = [
  {
    id: "korean-air",
    name: "대한항공",
    holdingInfo: "24주 보유",
    amount: "₩524,000",
    changeText: "+12.4% (₩58,000)",
    changeTone: "positive",
    icon: "✈",
    iconClassName: "bg-slate-100 text-slate-500",
  },
  {
    id: "apple",
    name: "애플 (Apple)",
    holdingInfo: "3주 보유",
    amount: "₩685,000",
    changeText: "-2.1% (₩14,000)",
    changeTone: "negative",
    icon: "▣",
    iconClassName: "bg-slate-100 text-slate-500",
  },
  {
    id: "cash",
    name: "현금 (CMA)",
    holdingInfo: "연 3.5% 수익률",
    amount: "₩369,000",
    changeText: "+₩1,240",
    changeTone: "positive",
    icon: "₩",
    iconClassName: "bg-[#DDF2CC] text-[#4E9E39]",
  },
];

const DONUT_RADIUS = 42;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

const donutSegments = allocationItems.map((item, index) => {
  const previousTotal = allocationItems
    .slice(0, index)
    .reduce((sum, current) => sum + current.percent, 0);

  return {
    ...item,
    dashArray: `${(item.percent / 100) * DONUT_CIRCUMFERENCE} ${DONUT_CIRCUMFERENCE}`,
    dashOffset:
      DONUT_CIRCUMFERENCE - (previousTotal / 100) * DONUT_CIRCUMFERENCE,
  };
});

const tabButtonClassName =
  "group flex flex-1 items-center justify-center gap-2 py-3 text-[13px] font-bold";

function FeedIcon({ isActive }: { isActive: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`h-[18px] w-[18px] ${isActive ? "text-primary" : "text-[#9da4b7]"}`}
      fill="currentColor"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="8" height="8" rx="1" />
      <rect x="13" y="3" width="8" height="8" rx="1" />
      <rect x="3" y="13" width="8" height="8" rx="1" />
      <rect x="13" y="13" width="8" height="8" rx="1" />
    </svg>
  );
}

function ChartIcon({ isActive }: { isActive: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`h-[18px] w-[18px] ${isActive ? "text-primary" : "text-[#9da4b7]"}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path d="M4 21V10h4v11" />
      <path d="M10 21V4h4v17" />
      <path d="M16 21v-7h4v7" />
    </svg>
  );
}

const UserProfilePage = () => {
  const [activeTab, setActiveTab] = useState<TabId>("feed");
  const [selectedRange, setSelectedRange] = useState<ChartRange>("1일");
  const activeChartPath = chartPaths[selectedRange];

  return (
    <section className="min-h-[calc(100vh-56px)] bg-white pb-10">
      <div className="mx-auto max-w-[420px] px-4 pb-6 pt-8">
        <section className="bg-white px-1 pb-8 pt-2">
          <div className="flex flex-col items-center">
            <div className="relative">
              <div className="h-28 w-28 rounded-full border-[5px] border-[#e8e9f7] bg-[radial-gradient(circle_at_35%_35%,#f4f4f7_10%,#d8dbe4_60%,#c3c8d2_100%)]" />
              <button
                type="button"
                className="absolute bottom-1 right-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-primary text-white"
                aria-label="프로필 설정"
              >
                <span className="text-[11px]">✪</span>
              </button>
            </div>

            <h2 className="mt-4 text-[26px] font-semibold tracking-[-0.04em] text-[#1d2033]">
              투자왕 민수
            </h2>
            <p className="mt-0 text-[15px] font-medium text-[#7d8293]">
              @minsoo_invest
            </p>

            <button
              type="button"
              className="mt-5 h-12 w-full rounded-full bg-primary text-[13px] font-bold text-white shadow-[0_10px_20px_rgba(76,71,238,0.24)]"
            >
              팔로우
            </button>
          </div>

          <section className="mt-8 grid grid-cols-3 rounded-[20px] bg-gray-50 px-3 py-3">
            {[
              { value: "1.2k", label: "팔로워" },
              { value: "850", label: "팔로잉" },
              { value: "42", label: "게시물" },
            ].map((item, index) => (
              <div
                key={item.label}
                className={`text-center ${index < 2 ? "border-r border-[#dfe3ef]" : ""}`}
              >
                <p className="text-[22px] font-extrabold tracking-[-0.03em] text-[#1f2534]">
                  {item.value}
                </p>
                <p className="mt-2 text-[12px] font-semibold text-[#8e92a1]">
                  {item.label}
                </p>
              </div>
            ))}
          </section>

          <section className="mt-9 border-b border-[#ebedf4]">
            <div className="flex">
              <button
                type="button"
                onClick={() => setActiveTab("feed")}
                className={`${tabButtonClassName} ${
                  activeTab === "feed" ? "text-primary" : "text-[#9da4b7]"
                }`}
              >
                <FeedIcon isActive={activeTab === "feed"} />
                숏폼 피드
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("portfolio")}
                className={`${tabButtonClassName} ${
                  activeTab === "portfolio" ? "text-primary" : "text-[#9da4b7]"
                }`}
              >
                <ChartIcon isActive={activeTab === "portfolio"} />
                포트폴리오
              </button>
            </div>

            <div
              className={`h-[3px] w-1/2 rounded-full bg-primary transition-transform duration-200 ${
                activeTab === "portfolio" ? "translate-x-full" : "translate-x-0"
              }`}
            />
          </section>

          {activeTab === "feed" ? (
            <section className="mt-5 grid grid-cols-3 gap-1.5">
              {myShorts.map((card) => (
                <article
                  key={card.id}
                  className="relative aspect-[3/4] overflow-hidden rounded-md bg-slate-200"
                  aria-label={`숏폼 ${card.id}`}
                >
                  <img
                    src={card.thumbnail}
                    alt={card.title}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_58%,rgba(0,0,0,0.65)_100%)]" />
                  <div className="absolute bottom-2 left-2 flex items-center gap-1 text-xs font-medium text-white">
                    <img src={PlayIcon} alt="play" className="h-3 w-3" />
                    <span>{card.views}</span>
                  </div>
                </article>
              ))}
            </section>
          ) : (
            <section className="space-y-6 pt-5">
              <article className="rounded-[28px] border border-slate-200 bg-slate-50 p-5 shadow-[0_8px_20px_rgba(15,23,42,0.03)]">
                <div className="mb-5 flex items-center justify-between">
                  <h3 className="text-[18px] font-normal text-slate-900">
                    수익률 분석
                  </h3>
                  <div className="flex rounded-full bg-slate-200 p-1 text-[13px]">
                    {chartRanges.map((range) => {
                      const isActive = range === selectedRange;

                      return (
                        <button
                          key={range}
                          type="button"
                          onClick={() => setSelectedRange(range)}
                          className={`rounded-full px-3 py-1 font-normal transition-colors ${
                            isActive
                              ? "bg-primary text-white shadow-sm"
                              : "text-slate-500"
                          }`}
                          aria-pressed={isActive}
                        >
                          {range}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="relative h-24 w-full">
                  <svg
                    className="h-full w-full"
                    preserveAspectRatio="none"
                    viewBox="0 0 100 40"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient
                        id="user-portfolio-chart-gradient"
                        x1="0"
                        x2="0"
                        y1="0"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#8BCF61" />
                        <stop offset="100%" stopColor="transparent" />
                      </linearGradient>
                    </defs>
                    <path
                      d={activeChartPath}
                      fill="none"
                      stroke="#8BCF61"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <path
                      d={`${activeChartPath} V40 H0 Z`}
                      fill="url(#user-portfolio-chart-gradient)"
                      opacity="0.2"
                    />
                  </svg>
                </div>
              </article>

              <section>
                <h3 className="px-1 text-[18px] font-normal tracking-[-0.03em] text-slate-900">
                  자산 구성 비중
                </h3>

                <article className="mt-3 rounded-[28px] border border-slate-100 bg-white px-5 py-5 shadow-[0_10px_24px_rgba(51,65,85,0.05)]">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[13px] font-normal text-slate-400">
                        총 자산 (Current)
                      </p>
                      <p className="mt-1 text-[20px] font-semibold tracking-[-0.03em] text-slate-900">
                        ₩12,500,000
                      </p>
                    </div>

                    <span className="rounded-full bg-[#E8F6DF] px-3 py-1.5 text-[13px] font-normal text-[#67B357]">
                      +5.2%
                    </span>
                  </div>

                  <div className="mt-5 flex items-center gap-5">
                    <div className="relative flex h-[116px] w-[116px] items-center justify-center">
                      <svg
                        viewBox="0 0 120 120"
                        className="h-full w-full -rotate-90"
                        aria-label="자산 구성 도넛 차트"
                        role="img"
                      >
                        <circle
                          cx="60"
                          cy="60"
                          r={DONUT_RADIUS}
                          fill="none"
                          stroke="#EDF1F7"
                          strokeWidth="18"
                        />
                        {donutSegments.map((segment) => (
                          <circle
                            key={segment.label}
                            cx="60"
                            cy="60"
                            r={DONUT_RADIUS}
                            fill="none"
                            stroke={segment.color}
                            strokeWidth="18"
                            strokeLinecap="butt"
                            strokeDasharray={segment.dashArray}
                            strokeDashoffset={segment.dashOffset}
                          />
                        ))}
                      </svg>
                      <div className="absolute h-[54px] w-[54px] rounded-full bg-white" />
                    </div>

                    <div className="flex-1 space-y-3">
                      {allocationItems.map((item) => (
                        <div
                          key={item.label}
                          className="flex items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-2.5">
                            <span
                              className="h-3 w-3 rounded-full"
                              style={{ backgroundColor: item.color }}
                              aria-hidden="true"
                            />
                            <span className="text-[14px] font-normal text-slate-500">
                              {item.label}
                            </span>
                          </div>

                          <span className="text-[14px] font-semibold text-slate-700">
                            {item.percent}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </article>
              </section>

              <section>
                <div className="flex items-center justify-between px-1">
                  <h3 className="text-[18px] font-normal tracking-[-0.03em] text-slate-900">
                    보유 자산
                  </h3>
                  <div className="flex items-center gap-2 text-[13px] text-slate-400">
                    <span>3</span>
                    <button
                      type="button"
                      className="text-[#9aa0b2]"
                      aria-label="자산 추가"
                    >
                      자산 추가 ⊕
                    </button>
                  </div>
                </div>

                <div className="mt-2 space-y-2.5">
                  {userHoldings.map((holding) => (
                    <article
                      key={holding.id}
                      className="flex items-center justify-between rounded-[24px] border border-slate-100 bg-white px-4 py-3.5 shadow-[0_6px_18px_rgba(51,65,85,0.04)]"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-full text-[15px] ${holding.iconClassName}`}
                        >
                          {holding.icon}
                        </div>

                        <div>
                          <p className="text-[16px] font-semibold tracking-[-0.03em] text-slate-900">
                            {holding.name}
                          </p>
                          <p className="mt-0.5 text-[12px] font-normal text-slate-400">
                            {holding.holdingInfo}
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="text-[16px] font-semibold tracking-[-0.03em] text-slate-900">
                          {holding.amount}
                        </p>
                        <p
                          className={`mt-0.5 text-[13px] font-normal ${
                            holding.changeTone === "positive"
                              ? "text-[#ef4444]"
                              : "text-[#6285FF]"
                          }`}
                        >
                          {holding.changeText}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            </section>
          )}
        </section>
      </div>
    </section>
  );
};

export default UserProfilePage;
