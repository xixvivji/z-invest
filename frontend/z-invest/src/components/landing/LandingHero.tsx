import { motion } from "framer-motion";

/* ── 피드 폰 목업 ───────────────────────────────── */
const FeedPhone = () => (
  <div className="relative mx-auto h-[540px] w-[256px]">
    <div className="absolute inset-0 rounded-[44px] bg-gradient-to-b from-gray-700 to-gray-900 shadow-2xl" />
    <div className="absolute inset-[3px] overflow-hidden rounded-[41px] bg-black">
      {/* 노치 */}
      <div className="absolute left-1/2 top-0 z-10 h-6 w-24 -translate-x-1/2 rounded-b-2xl bg-black" />

      {/* 상태바 */}
      <div className="flex items-center justify-between px-5 pb-1 pt-2">
        <span className="text-[10px] font-medium text-white">9:41</span>
        <span className="text-[10px] text-white/70">●●●</span>
      </div>

      {/* 피드 탭 헤더 */}
      <div className="flex items-center justify-center gap-5 pb-2">
        {["추천", "팔로잉", "공식"].map((tab, i) => (
          <div key={tab} className="relative flex flex-col items-center">
            <span
              className={`text-[11px] font-semibold ${i === 0 ? "text-white" : "text-white/40"}`}
            >
              {tab}
            </span>
            {i === 0 && (
              <div className="mt-0.5 h-[3px] w-8 rounded-full bg-primary shadow-[0_0_8px_rgba(84,43,233,0.8)]" />
            )}
          </div>
        ))}
      </div>

      {/* 비디오 영역 */}
      <div className="relative flex-1 bg-[#222222]">
        <div className="absolute inset-0 bg-gradient-to-b from-indigo-900/50 via-gray-900/80 to-black" />

        {/* 차트 배경 */}
        <div className="absolute left-4 right-4 top-14 opacity-50">
          <svg viewBox="0 0 200 60" className="h-16 w-full">
            <polyline
              points="0,50 30,45 55,48 80,30 110,25 140,15 165,10 200,5"
              fill="none"
              stroke="#2DC98E"
              strokeWidth="2"
            />
            <path
              d="M0,50 30,45 55,48 80,30 110,25 140,15 165,10 200,5 L200,60 L0,60 Z"
              fill="rgba(45,201,142,0.08)"
            />
          </svg>
        </div>

        {/* 좌하단 주식 정보 오버레이 */}
        <div className="absolute bottom-[72px] left-3 right-12">
          {/* 종목 태그 — 실제 서비스: rounded-[4px] border-white/10 bg-white/10 */}
          <div className="mb-1.5 inline-flex items-center rounded-[4px] border border-white/10 bg-white/10 px-2 py-1">
            <span className="text-[11px] font-semibold text-white">005930</span>
          </div>
          {/* 종목명 — 실제 서비스: text-[20px] font-bold */}
          <p className="text-[18px] font-bold text-white">삼성전자</p>
          <p className="mt-0.5 text-[11px] text-white/60">반도체 업황 회복 기대감 확대</p>

          {/* AI 인사이트 뱃지 */}
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-primary/20 px-2.5 py-1 backdrop-blur-sm">
            <span className="text-[10px]">🤖</span>
            <span className="text-[10px] font-semibold text-white">AI 인사이트 보기</span>
          </div>
        </div>

        {/* 우측 액션 버튼 — 실제 서비스: scale(0.7) */}
        <div className="absolute bottom-[76px] right-2 flex flex-col items-center gap-3">
          {[
            { icon: "❤️", label: "1.2K" },
            { icon: "💬", label: "87" },
            { icon: "↗️", label: "공유" },
          ].map(({ icon, label }) => (
            <div key={label} className="flex flex-col items-center gap-0.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 shadow-lg backdrop-blur-sm">
                <span className="text-base">{icon}</span>
              </div>
              <span className="text-[9px] font-bold text-white">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 하단 탭 */}
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-around border-t border-white/10 bg-black/90 px-2 py-2">
        {[
          { icon: "🏠", label: "홈", active: false },
          { icon: "▶️", label: "피드", active: true },
          { icon: "👥", label: "그룹", active: false },
          { icon: "📈", label: "내 자산", active: false },
        ].map(({ icon, label, active }) => (
          <div key={label} className="flex flex-col items-center gap-0.5">
            <span className="text-sm">{icon}</span>
            <span className={`text-[9px] ${active ? "font-semibold text-white" : "text-white/40"}`}>
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
    <div className="absolute -bottom-8 left-1/2 h-28 w-40 -translate-x-1/2 rounded-full bg-primary/20 blur-3xl" />
  </div>
);

/* ── 포트폴리오 폰 목업 ──────────────────────────── */
const PortfolioPhone = () => {
  const holdings = [
    { name: "삼성전자", code: "005930", qty: 10, rate: 8.4, up: true },
    { name: "카카오", code: "035720", qty: 5, rate: 4.2, up: true },
    { name: "현대차", code: "005380", qty: 3, rate: -1.3, up: false },
  ];

  return (
    <div className="relative mx-auto h-[540px] w-[256px]">
      <div className="absolute inset-0 rounded-[44px] bg-gradient-to-b from-gray-600 to-gray-800 shadow-2xl" />
      <div className="absolute inset-[3px] overflow-hidden rounded-[41px] bg-[#F5F5F7]">
        {/* 노치 */}
        <div className="absolute left-1/2 top-0 z-10 h-6 w-24 -translate-x-1/2 rounded-b-2xl bg-[#F5F5F7]" />

        {/* 상태바 */}
        <div className="flex items-center justify-between px-5 pb-1 pt-2">
          <span className="text-[10px] font-medium text-gray-700">9:41</span>
          <span className="text-[10px] text-gray-500">●●●</span>
        </div>

        {/* 헤더 */}
        <div className="px-4 pb-2 pt-1">
          <p className="text-center text-[13px] font-semibold tracking-[-0.02em] text-gray-800">
            포트폴리오
          </p>
        </div>

        {/* 콘텐츠 */}
        <div className="space-y-2.5 px-3">
          {/* 총 자산 카드 — 실제 서비스: text-[38px] font-bold text-[#7C78E8] */}
          <div className="rounded-[20px] bg-white p-4 shadow-[0_2px_10px_rgba(31,36,53,0.04)]">
            <p className="text-[10px] text-gray-400">총 자산</p>
            <p className="text-[24px] font-bold text-[#7C78E8]">₩2,847,300</p>
            <span className="mt-1 inline-block rounded-full bg-secondary/10 px-2 py-0.5 text-[10px] font-semibold text-secondary">
              +₩347,300 (+13.9%)
            </span>
          </div>

          {/* 그룹 포트폴리오 카드 — featured: gradient #7C78E8 → #5F58D8 */}
          <div className="rounded-[20px] bg-gradient-to-br from-[#7C78E8] to-[#5F58D8] p-3 shadow-sm">
            <p className="text-[9px] font-medium text-white/70">모임 포트폴리오</p>
            <p className="text-[12px] font-bold text-white">AI 테마 투자 클럽</p>
            <div className="mt-1.5 flex items-center justify-between">
              <div className="flex -space-x-1">
                {["#E8E5FF", "#D5F0E8", "#FFE5CC"].map((c, i) => (
                  <div
                    key={i}
                    className="h-5 w-5 rounded-full border-2 border-white/40"
                    style={{ backgroundColor: c }}
                  />
                ))}
                <div className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-white/40 bg-white/20 text-[8px] font-semibold text-white">
                  +2
                </div>
              </div>
              <span className="text-[12px] font-bold text-white">+12.4%</span>
            </div>
          </div>

          {/* 보유 종목 */}
          <div className="rounded-[20px] bg-white p-3 shadow-[0_2px_10px_rgba(31,36,53,0.04)]">
            <p className="mb-2 text-[11px] font-bold text-gray-800">보유 종목</p>
            <div className="space-y-2">
              {holdings.map((h) => (
                <div key={h.code} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-50 text-[9px] font-bold text-primary">
                      {h.name[0]}
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold text-[#2B3040]">{h.name}</p>
                      <p className="text-[9px] text-gray-400">{h.qty}주 보유</p>
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-semibold ${h.up ? "text-secondary" : "text-red-500"}`}
                  >
                    {h.up ? "+" : ""}{h.rate}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 하단 탭 */}
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-around border-t border-gray-100 bg-white px-2 py-2">
          {[
            { icon: "🏠", label: "홈", active: false },
            { icon: "▶️", label: "피드", active: false },
            { icon: "👥", label: "그룹", active: false },
            { icon: "📈", label: "내 자산", active: true },
          ].map(({ icon, label, active }) => (
            <div key={label} className="flex flex-col items-center gap-0.5">
              <span className="text-sm">{icon}</span>
              <span
                className={`text-[9px] ${active ? "font-semibold text-primary" : "text-gray-400"}`}
              >
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="absolute -bottom-8 left-1/2 h-28 w-40 -translate-x-1/2 rounded-full bg-secondary/15 blur-3xl" />
    </div>
  );
};

/* ── Hero 섹션 ──────────────────────────────────── */
interface LandingHeroProps {
  onInstallApp: () => void;
  onContinueWeb: () => void;
}

const LandingHero = ({ onInstallApp, onContinueWeb }: LandingHeroProps) => {
  return (
    <section className="relative min-h-screen overflow-hidden bg-white">
      {/* 배경 글로우 */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-[10%] -top-[5%] h-[50vh] w-[60vw] max-w-[600px] rounded-full bg-[radial-gradient(circle_at_center,rgba(84,43,233,0.08)_0%,rgba(84,43,233,0.03)_40%,transparent_70%)]" />
        <div className="absolute -bottom-[10%] -right-[10%] h-[50vh] w-[60vw] max-w-[600px] rounded-full bg-[radial-gradient(circle_at_center,rgba(45,201,142,0.1)_0%,rgba(45,201,142,0.04)_40%,transparent_70%)]" />
      </div>

      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col items-center justify-center gap-12 px-6 pb-16 pt-24 lg:flex-row lg:gap-16">
        {/* 텍스트 영역 */}
        <div className="flex-1 text-center lg:text-left">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary-4 px-4 py-1.5 text-[13px] font-semibold text-primary">
              📱 Z세대 투자 플랫폼
            </span>
          </motion.div>

          <motion.h1
            className="mb-3 text-[36px] font-bold leading-tight text-[#111] sm:text-[44px]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            보고, 따라하고,
            <br />
            <span className="bg-[linear-gradient(90deg,#542BE9_0%,#7C7FD8_50%,#2DC98E_100%)] bg-clip-text text-transparent">
              함께 투자하세요
            </span>
          </motion.h1>

          <motion.p
            className="mb-3 text-[15px] font-medium tracking-widest text-gray-4"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            Scroll, Tap, Invest
          </motion.p>

          <motion.p
            className="mb-8 text-[16px] leading-relaxed text-gray-5"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            숏폼으로 투자 트렌드를 파악하고,
            <br className="hidden sm:block" />
            그룹을 만들어 함께 포트폴리오를 운영하세요.
          </motion.p>

          <motion.div
            className="flex flex-col items-center gap-3 sm:flex-row lg:items-start"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <button
              type="button"
              onClick={onInstallApp}
              className="w-full rounded-2xl bg-primary px-8 py-4 text-[16px] font-semibold text-white transition-opacity hover:opacity-90 active:opacity-80 sm:w-auto"
            >
              앱으로 시작하기
            </button>
            <button
              type="button"
              onClick={onContinueWeb}
              className="w-full rounded-2xl border border-gray-3 bg-white px-8 py-4 text-[16px] font-semibold text-gray-6 transition-colors hover:bg-gray-1 active:bg-gray-2 sm:w-auto"
            >
              웹으로 계속하기
            </button>
          </motion.div>

          <motion.div
            className="mt-8 flex items-center justify-center gap-6 lg:justify-start"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.6 }}
          >
            <div className="text-center">
              <p className="text-[20px] font-bold text-[#111]">숏폼</p>
              <p className="text-[12px] text-gray-5">투자 콘텐츠</p>
            </div>
            <div className="h-8 w-px bg-gray-3" />
            <div className="text-center">
              <p className="text-[20px] font-bold text-[#111]">그룹</p>
              <p className="text-[12px] text-gray-5">공동 투자</p>
            </div>
            <div className="h-8 w-px bg-gray-3" />
            <div className="text-center">
              <p className="text-[20px] font-bold text-[#111]">AI</p>
              <p className="text-[12px] text-gray-5">종목 분석</p>
            </div>
          </motion.div>
        </div>

        {/* 폰 목업 두 개 */}
        <motion.div
          className="flex flex-shrink-0 items-start gap-4"
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.2 }}
        >
          {/* 앞쪽 폰: 피드 */}
          <div className="relative z-10">
            <FeedPhone />
          </div>
          {/* 뒤쪽 폰: 포트폴리오 — 모바일 숨김, 데스크탑에서 mt-12로 stagger */}
          <div className="mt-12 hidden lg:block">
            <div className="opacity-85">
              <PortfolioPhone />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default LandingHero;
