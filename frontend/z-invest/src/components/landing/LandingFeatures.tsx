import { motion } from "framer-motion";

/* ── 기능별 목업 UI ─────────────────────────────── */

const FeedMockup = () => (
  <div className="overflow-hidden rounded-xl bg-gray-900">
    {/* 미니 피드 아이템 */}
    {[
      { ticker: "005380", change: "+2.14%", up: true, title: "현대차, 전기차 판매 호조" },
      { ticker: "035720", change: "+1.87%", up: true, title: "카카오, 신사업 기대감 상승" },
      { ticker: "005930", change: "-0.54%", up: false, title: "삼성전자 외국인 순매도" },
    ].map((item, i) => (
      <div
        key={i}
        className={`flex items-center gap-3 px-3 py-2.5 ${i < 2 ? "border-b border-white/5" : ""}`}
      >
        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary/40 to-secondary/30">
          <span className="text-[10px] font-bold text-white">{item.ticker.slice(0, 1)}</span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[11px] font-semibold text-white">{item.title}</p>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="text-[10px] text-white/40">{item.ticker}</span>
            <span className={`text-[10px] font-medium ${item.up ? "text-secondary" : "text-red-400"}`}>
              {item.change}
            </span>
          </div>
        </div>
        <div className="flex-shrink-0">
          <div className="flex h-6 items-end gap-px">
            {[3, 5, 4, 6, 5, 7, item.up ? 8 : 3].map((h, j) => (
              <div
                key={j}
                className={`w-1 rounded-sm ${item.up ? "bg-secondary/60" : "bg-red-400/60"}`}
                style={{ height: `${h * 2}px` }}
              />
            ))}
          </div>
        </div>
      </div>
    ))}
  </div>
);

const GroupMockup = () => (
  <div className="space-y-2.5">
    {/* 그룹 카드 */}
    <div className="rounded-xl border border-primary-4 bg-white p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[12px] font-bold text-[#111]">🚀 AI 테마 투자 클럽</span>
        <span className="rounded-full bg-secondary/10 px-2 py-0.5 text-[10px] font-semibold text-secondary">
          +12.4%
        </span>
      </div>
      <div className="mb-2 flex -space-x-1">
        {["#7C7FD8", "#2DC98E", "#542BE9", "#A8D77E"].map((c, i) => (
          <div
            key={i}
            className="h-5 w-5 rounded-full border-2 border-white"
            style={{ backgroundColor: c }}
          />
        ))}
        <div className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-gray-2 text-[8px] font-semibold text-gray-6">
          +3
        </div>
      </div>
      <div className="flex gap-1">
        {["005930", "035720", "005380"].map((t) => (
          <span key={t} className="rounded bg-gray-2 px-1.5 py-0.5 text-[9px] font-medium text-gray-6">
            {t}
          </span>
        ))}
      </div>
    </div>
    <div className="rounded-xl border border-gray-3 bg-white p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[12px] font-bold text-[#111]">💰 배당주 장기 투자</span>
        <span className="rounded-full bg-gray-2 px-2 py-0.5 text-[10px] font-semibold text-gray-6">
          +7.8%
        </span>
      </div>
      <p className="text-[10px] text-gray-5">멤버 8명 · 운용 자산 ₩24.5M</p>
    </div>
  </div>
);

const AIMockup = () => (
  <div className="space-y-2.5">
    {/* AI 분석 헤더 */}
    <div className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary/10 to-secondary/10 px-3 py-2">
      <span className="text-base">🤖</span>
      <p className="text-[11px] font-bold text-[#111]">AI 종목 분석 리포트</p>
      <span className="ml-auto rounded-full bg-secondary/20 px-2 py-0.5 text-[9px] font-semibold text-secondary">
        실시간
      </span>
    </div>
    {/* 분석 항목 */}
    {[
      { label: "투자 심리", score: 82, color: "bg-secondary" },
      { label: "뉴스 긍정도", score: 74, color: "bg-primary" },
      { label: "커뮤니티 반응", score: 91, color: "bg-secondary" },
    ].map((item) => (
      <div key={item.label} className="space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-gray-6">{item.label}</span>
          <span className="text-[10px] font-semibold text-[#111]">{item.score}</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-gray-2">
          <div
            className={`h-full rounded-full ${item.color}`}
            style={{ width: `${item.score}%` }}
          />
        </div>
      </div>
    ))}
    {/* AI 코멘트 */}
    <div className="rounded-xl bg-primary-4 px-3 py-2">
      <p className="text-[10px] leading-relaxed text-primary">
        💡 삼성전자는 현재 긍정적 뉴스 비중이 높고 커뮤니티 관심도가 상승 중입니다.
      </p>
    </div>
  </div>
);

/* ── 기능 카드 데이터 ─────────────────────────────── */

const FEATURES = [
  {
    icon: "📱",
    title: "숏폼 투자 콘텐츠",
    gradient: "from-blue-500/10 to-indigo-500/10",
    borderHover: "hover:border-blue-300",
    description:
      "30초 숏폼으로 주식·ETF 트렌드를 빠르게 파악하세요. 전문가의 투자 인사이트를 스크롤 하나로 흡수합니다.",
    mockup: <FeedMockup />,
  },
  {
    icon: "🤝",
    title: "그룹 공동 투자",
    gradient: "from-purple-500/10 to-pink-500/10",
    borderHover: "hover:border-purple-300",
    description:
      "친구들과 함께 투자 그룹을 만들어 공동 포트폴리오를 운영하세요. 서로의 아이디어를 나누고 함께 성장합니다.",
    mockup: <GroupMockup />,
  },
  {
    icon: "🤖",
    title: "AI 종목 분석",
    gradient: "from-emerald-500/10 to-teal-500/10",
    borderHover: "hover:border-emerald-300",
    description:
      "AI가 뉴스, 커뮤니티 반응, 투자 심리를 실시간으로 분석해 종목 인사이트를 제공합니다. 데이터 기반으로 더 똑똑하게 투자하세요.",
    mockup: <AIMockup />,
  },
];

const LandingFeatures = () => {
  return (
    <section className="bg-gray-1 py-24">
      <div className="mx-auto max-w-6xl px-6">
        {/* 섹션 헤더 */}
        <motion.div
          className="mb-14 text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 0.5 }}
        >
          <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-primary-4 px-4 py-1.5 text-[13px] font-semibold text-primary">
            핵심 기능
          </span>
          <h2 className="mb-4 text-[28px] font-bold text-[#111] sm:text-[34px]">
            스마트 투자를 위한 모든 것
          </h2>
          <p className="text-[15px] leading-relaxed text-gray-5">
            숏폼 콘텐츠부터 그룹 투자, AI 종목 분석까지.
            <br className="hidden sm:block" />
            Z맘대로가 제공하는 3가지 핵심 기능을 만나보세요.
          </p>
        </motion.div>

        {/* 카드 그리드 */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature, index) => (
            <motion.div
              key={feature.title}
              className={`group overflow-hidden rounded-3xl border border-gray-3 bg-white p-6 transition-all duration-300 hover:shadow-lg ${feature.borderHover}`}
              initial={{ opacity: 0, y: 40, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              {/* 아이콘 + 타이틀 */}
              <div
                className={`mb-4 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-br ${feature.gradient} px-3 py-2`}
              >
                <span className="text-2xl">{feature.icon}</span>
                <span className="text-[14px] font-bold text-[#111]">{feature.title}</span>
              </div>

              {/* 설명 */}
              <p className="mb-5 text-[13px] leading-relaxed text-gray-5">
                {feature.description}
              </p>

              {/* 목업 */}
              <div className="overflow-hidden rounded-xl bg-gray-1 p-3">
                {feature.mockup}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default LandingFeatures;
