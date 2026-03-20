import { useNavigate } from "react-router-dom";
import { Header } from "@/widgets/header/Header";
import { Button } from "@/shared/ui/button";

type PortfolioWeight = {
  id: string;
  label: string;
  percent: number;
  color: string;
  textClassName: string;
};

type StockRecommendation = {
  id: string;
  name: string;
  ticker: string;
  reason: string;
  icon: "apple" | "chip" | "chart";
  iconContainerClassName: string;
  iconClassName: string;
};

type BottomNavItem = {
  id: string;
  label: string;
  icon: "home" | "invest" | "analysis" | "community" | "profile";
  to?: string;
  active?: boolean;
};

type RadarAxis = {
  label: string;
  angle: number;
  value: number;
  labelClassName: string;
};

const portfolioWeights: PortfolioWeight[] = [
  {
    id: "tech",
    label: "우량 기술주",
    percent: 50,
    color: "#7D7BEF",
    textClassName: "text-[#7D7BEF]",
  },
  {
    id: "etf",
    label: "ETF (지수 추종)",
    percent: 30,
    color: "#9AD36A",
    textClassName: "text-[#9AD36A]",
  },
  {
    id: "bond",
    label: "단기 채권/현금",
    percent: 20,
    color: "#73B6F0",
    textClassName: "text-[#73B6F0]",
  },
];

const stockRecommendations: StockRecommendation[] = [
  {
    id: "apple",
    name: "Apple",
    ticker: "AAPL",
    reason: "안정적 현금흐름, 기술 해자",
    icon: "apple",
    iconContainerClassName: "bg-slate-50 text-slate-600",
    iconClassName: "text-slate-600",
  },
  {
    id: "nvidia",
    name: "NVIDIA",
    ticker: "NVDA",
    reason: "AI 트렌드 주도, 성장성",
    icon: "chip",
    iconContainerClassName: "bg-slate-50 text-[#7D7BEF]",
    iconClassName: "text-[#7D7BEF]",
  },
  {
    id: "qqq",
    name: "QQQ",
    ticker: "ETF",
    reason: "나스닥 100 지수 추종, 분산투자",
    icon: "chart",
    iconContainerClassName: "bg-slate-50 text-emerald-500",
    iconClassName: "text-emerald-500",
  },
];

const bottomNavItems: BottomNavItem[] = [
  { id: "home", label: "홈", icon: "home", to: "/feed" },
  { id: "invest", label: "투자", icon: "invest", to: "/invest/holdings" },
  { id: "analysis", label: "분석", icon: "analysis", active: true },
  {
    id: "community",
    label: "커뮤니티",
    icon: "community",
    to: "/group-account",
  },
  { id: "profile", label: "프로필", icon: "profile", to: "/profile" },
];

const radarAxes: RadarAxis[] = [
  {
    label: "위험선호",
    angle: -90,
    value: 0.78,
    labelClassName: "left-1/2 top-4 -translate-x-1/2",
  },
  {
    label: "장기투자",
    angle: -30,
    value: 0.34,
    labelClassName: "right-4 top-[28%]",
  },
  {
    label: "기술친화",
    angle: 30,
    value: 0.9,
    labelClassName: "right-4 bottom-[25%]",
  },
  {
    label: "배당선호",
    angle: 90,
    value: 0.68,
    labelClassName: "bottom-4 left-1/2 -translate-x-1/2",
  },
  {
    label: "시장민감",
    angle: 150,
    value: 0.56,
    labelClassName: "left-4 bottom-[25%]",
  },
  {
    label: "사회공헌",
    angle: 210,
    value: 0.88,
    labelClassName: "left-4 top-[28%]",
  },
];

const radarCenter = 160;
const radarOuterRadius = 112;
const radarInnerRadius = 56;

function polarToPoint(angle: number, radius: number) {
  const radian = (Math.PI / 180) * angle;

  return {
    x: radarCenter + radius * Math.cos(radian),
    y: radarCenter + radius * Math.sin(radian),
  };
}

function buildRadarPolygon(radius: number, values?: number[]) {
  return radarAxes
    .map((axis, index) => {
      const point = polarToPoint(axis.angle, radius * (values?.[index] ?? 1));
      return `${point.x},${point.y}`;
    })
    .join(" ");
}

const radarOuterPolygon = buildRadarPolygon(radarOuterRadius);
const radarInnerPolygon = buildRadarPolygon(radarInnerRadius);
const radarDataPolygon = buildRadarPolygon(
  radarOuterRadius,
  radarAxes.map((axis) => axis.value),
);

function AppleIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-6 w-6"
      aria-hidden="true"
    >
      <path d="M15.2 3.6c.7-.8 1.1-1.8 1-2.8-1 .1-2.1.7-2.8 1.4-.7.7-1.2 1.8-1 2.8 1 0 2.1-.5 2.8-1.4ZM18.6 13.7c0-2.9 2.4-4.2 2.5-4.3-1.4-2-3.5-2.2-4.2-2.2-1.8-.2-3.5 1.1-4.4 1.1-.9 0-2.3-1.1-3.8-1.1-2 0-3.8 1.1-4.8 2.8-2.1 3.5-.5 8.7 1.5 11.5 1 1.4 2.1 2.9 3.6 2.8 1.4-.1 2-.9 3.7-.9 1.7 0 2.2.9 3.8.9 1.6 0 2.6-1.4 3.6-2.8 1.2-1.7 1.7-3.4 1.7-3.5-.1 0-3.2-1.2-3.2-4.3Z" />
    </svg>
  );
}

function ChipIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
      aria-hidden="true"
    >
      <rect x="7" y="7" width="10" height="10" rx="2" />
      <path d="M9 3v4" />
      <path d="M15 3v4" />
      <path d="M9 17v4" />
      <path d="M15 17v4" />
      <path d="M3 9h4" />
      <path d="M3 15h4" />
      <path d="M17 9h4" />
      <path d="M17 15h4" />
    </svg>
  );
}

function ChartIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
      aria-hidden="true"
    >
      <path d="M4 19h16" />
      <path d="M7 16v-5" />
      <path d="M12 16V8" />
      <path d="M17 16v-3" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

function HomeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-6 w-6"
      aria-hidden="true"
    >
      <path d="M12 3 3 10.2V21h6.3v-5.4h5.4V21H21V10.2L12 3Z" />
    </svg>
  );
}

function InvestIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
      aria-hidden="true"
    >
      <path d="M4 17 10 11l4 4 6-8" />
      <path d="M16 7h4v4" />
    </svg>
  );
}

function AnalysisIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-6 w-6"
      aria-hidden="true"
    >
      <path d="M5 4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h14V4H5Zm4 13H7V9h2v8Zm4 0h-2V6h2v11Zm4 0h-2v-5h2v5Z" />
    </svg>
  );
}

function CommunityIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-6 w-6"
      aria-hidden="true"
    >
      <path d="M16 11c1.7 0 3-1.3 3-3s-1.3-3-3-3-3 1.3-3 3 1.3 3 3 3ZM8 11c1.7 0 3-1.3 3-3S9.7 5 8 5 5 6.3 5 8s1.3 3 3 3Zm0 2c-2.7 0-8 1.4-8 4v2h16v-2c0-2.6-5.3-4-8-4Zm8 0c-.3 0-.7 0-1 .1 1.2.8 2 2 2 3.4V19h7v-2c0-2.6-5.3-4-8-4Z" />
    </svg>
  );
}

function ProfileIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-6 w-6"
      aria-hidden="true"
    >
      <path d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm0 2c-2.7 0-8 1.3-8 4v2h16v-2c0-2.7-5.3-4-8-4Z" />
    </svg>
  );
}

function BottomNavIcon({ icon }: { icon: BottomNavItem["icon"] }) {
  switch (icon) {
    case "home":
      return <HomeIcon />;
    case "invest":
      return <InvestIcon />;
    case "analysis":
      return <AnalysisIcon />;
    case "community":
      return <CommunityIcon />;
    default:
      return <ProfileIcon />;
  }
}

function StockIcon({ icon }: { icon: StockRecommendation["icon"] }) {
  switch (icon) {
    case "apple":
      return <AppleIcon />;
    case "chip":
      return <ChipIcon />;
    default:
      return <ChartIcon />;
  }
}

const InvestmentTestResultPage = () => {
  const navigate = useNavigate();

  return (
    <>
      <Header
        title="나의 투자 페르소나"
        showBackButton={false}
        backgroundClass="bg-white/80 backdrop-blur-md"
      />

      <div className="min-h-screen bg-[#F6F6F8] font-['Manrope',sans-serif] text-slate-900 antialiased">
        <div className="relative mx-auto flex min-h-screen w-full max-w-[480px] flex-col bg-white shadow-xl">
          <main className="flex-1 overflow-y-auto px-6 pb-10 pt-[72px]">
            <section className="flex flex-col items-center px-2 py-8 text-center">
              <div className="relative mb-6">
                <div className="h-32 w-32 rounded-full bg-gradient-to-tr from-[#7D7BEF] to-[#8D92FF] p-1 shadow-[0_12px_32px_rgba(125,123,239,0.22)]"></div>

                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#7D7BEF] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white">
                  AI 분석 결과
                </div>
              </div>

              <h2 className="text-[28px] font-normal tracking-[-0.04em] text-slate-900">
                냉철한 데이터 분석가
              </h2>
              <p className="mt-2 text-[15px] text-slate-500">
                이성적이고 체계적인 투자 스타일
              </p>
            </section>

            <section className="py-4">
              <h3 className="mb-4 text-[18px] font-normal text-slate-900">
                투자 성향 육각형 분석
              </h3>

              <div className="relative flex aspect-square w-full items-center justify-center rounded-[28px] bg-slate-50 p-6">
                <svg
                  className="h-full w-full"
                  viewBox="0 0 320 320"
                  aria-hidden="true"
                >
                  <polygon
                    fill="none"
                    points={radarOuterPolygon}
                    stroke="#CDD3DF"
                    strokeWidth="1.5"
                  />
                  <polygon
                    fill="none"
                    points={radarInnerPolygon}
                    stroke="#D7DDE7"
                    strokeWidth="1.5"
                  />
                  {radarAxes.map((axis) => {
                    const endPoint = polarToPoint(axis.angle, radarOuterRadius);

                    return (
                      <line
                        key={axis.label}
                        x1={radarCenter}
                        y1={radarCenter}
                        x2={endPoint.x}
                        y2={endPoint.y}
                        stroke="#D7DDE7"
                        strokeWidth="1.2"
                      />
                    );
                  })}
                  <polygon
                    points={radarDataPolygon}
                    fill="rgba(125,123,239,0.32)"
                    stroke="#7D7BEF"
                    strokeWidth="3"
                  />
                </svg>

                {radarAxes.map((axis) => (
                  <span
                    key={axis.label}
                    className={`absolute text-[11px] font-bold text-slate-600 ${axis.labelClassName}`}
                  >
                    {axis.label}
                  </span>
                ))}
              </div>
            </section>

            <section className="py-4">
              <div className="rounded-2xl border border-[#7D7BEF]/20 bg-[#7D7BEF]/10 p-5">
                <p className="text-[14px] leading-relaxed text-slate-700">
                  데이터에 기반한 철저한 분석을 통해 위험을 최소화하고 안정적인
                  수익을 추구하는 스타일입니다. 최신 기술 동향에 대한 관심이
                  높으며, 감정에 흔들리지 않는 팩트 기반의 투자를 지향합니다.
                </p>
              </div>
            </section>

            <section className="py-6">
              <h3 className="mb-4 text-[18px] font-normal text-slate-900">
                추천 포트폴리오 비중
              </h3>

              <div className="rounded-[28px] border border-[#D9E1EE] bg-white px-4 py-5 shadow-[0_10px_24px_rgba(15,23,42,0.06)]">
                <div className="flex items-center gap-4">
                  <div className="relative h-[100px] w-[100px] shrink-0">
                    <svg
                      className="h-full w-full -rotate-90"
                      viewBox="0 0 36 36"
                      aria-hidden="true"
                    >
                      <path
                        d="M18 2.0845a15.9155 15.9155 0 0 1 0 31.831a15.9155 15.9155 0 0 1 0-31.831"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="4"
                        className="text-slate-100"
                      />
                      <path
                        d="M18 2.0845a15.9155 15.9155 0 0 1 0 31.831a15.9155 15.9155 0 0 1 0-31.831"
                        fill="none"
                        stroke={portfolioWeights[0].color}
                        strokeWidth="4"
                        strokeDasharray="50 100"
                        strokeLinecap="round"
                      />
                      <path
                        d="M18 2.0845a15.9155 15.9155 0 0 1 0 31.831a15.9155 15.9155 0 0 1 0-31.831"
                        fill="none"
                        stroke={portfolioWeights[1].color}
                        strokeWidth="4"
                        strokeDasharray="30 100"
                        strokeDashoffset="-50"
                        strokeLinecap="round"
                      />
                      <path
                        d="M18 2.0845a15.9155 15.9155 0 0 1 0 31.831a15.9155 15.9155 0 0 1 0-31.831"
                        fill="none"
                        stroke={portfolioWeights[2].color}
                        strokeWidth="4"
                        strokeDasharray="20 100"
                        strokeDashoffset="-80"
                        strokeLinecap="round"
                      />
                    </svg>

                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                      <span className="text-[10px] font-bold leading-none text-slate-500">
                        AI
                      </span>
                      <span className="mt-1 text-[14px] font-extrabold leading-none text-slate-700">
                        추천
                      </span>
                    </div>
                  </div>

                  <div className="min-w-0 flex-1 space-y-4">
                    {portfolioWeights.map((weight) => (
                      <div
                        key={weight.id}
                        className="flex items-center justify-between gap-3"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div
                            className="h-3.5 w-3.5 shrink-0 rounded-full"
                            style={{ backgroundColor: weight.color }}
                            aria-hidden="true"
                          />
                          <p className="truncate text-[12px] font-semibold text-slate-800">
                            {weight.label}
                          </p>
                        </div>

                        <span className="shrink-0 text-[12px] font-extrabold text-slate-900">
                          {weight.percent}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <section className="py-6">
              <h3 className="mb-4 text-[18px] font-normal text-slate-900">
                나와 잘 맞는 종목
              </h3>

              <div className="space-y-3">
                {stockRecommendations.map((stock) => (
                  <button
                    key={stock.id}
                    type="button"
                    onClick={() => navigate("/invest/holdings")}
                    className="flex w-full items-center gap-4 rounded-[20px] border border-slate-100 bg-white p-4 text-left shadow-sm transition-colors hover:border-[#7D7BEF]/30"
                    aria-label={`${stock.name} 종목 보기`}
                  >
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl ${stock.iconContainerClassName}`}
                    >
                      <StockIcon icon={stock.icon} />
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">
                          {stock.name}
                        </span>
                        <span className="text-[12px] text-slate-400">
                          {stock.ticker}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[12px] text-slate-500">
                        {stock.reason}
                      </p>
                    </div>

                    <span className="text-slate-400">
                      <ChevronRightIcon />
                    </span>
                  </button>
                ))}
              </div>
            </section>
            <section className="pt-8">
              <Button
                type="button"
                width="full"
                variant="ghost"
                onClick={() => navigate("/profile")}
                className="rounded-[20px] text-[18px] font-bold shadow-[0_14px_28px_rgba(191,170,255,0.3)]"
                style={{ backgroundColor: "#2DC98E", color: "#FFFFFF" }}
              >
                확인
              </Button>
            </section>
          </main>

          <nav aria-label="분석 하단 네비게이션" className="hidden">
            {bottomNavItems.map((item) => {
              const isActive = item.active === true;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.to) {
                      navigate(item.to);
                    }
                  }}
                  className={`flex flex-1 flex-col items-center gap-1 ${
                    isActive ? "text-primary" : "text-slate-400"
                  }`}
                  aria-label={item.label}
                >
                  <BottomNavIcon icon={item.icon} />
                  <span
                    className={`text-[10px] ${
                      isActive ? "font-bold" : "font-medium"
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </>
  );
};

export default InvestmentTestResultPage;
