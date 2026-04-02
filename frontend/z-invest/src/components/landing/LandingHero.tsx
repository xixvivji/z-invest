import { motion } from "framer-motion";

const PhoneMockup = () => (
  <div className="relative mx-auto h-[540px] w-[260px]">
    {/* 폰 프레임 */}
    <div className="absolute inset-0 rounded-[44px] bg-gradient-to-b from-gray-700 to-gray-900 shadow-2xl" />
    <div className="absolute inset-[3px] overflow-hidden rounded-[41px] bg-black">
      {/* 노치 */}
      <div className="absolute left-1/2 top-0 z-10 h-6 w-24 -translate-x-1/2 rounded-b-2xl bg-black" />

      {/* 상태바 */}
      <div className="flex items-center justify-between px-5 pb-1 pt-2">
        <span className="text-[10px] font-medium text-white">9:41</span>
        <div className="flex items-center gap-1">
          <span className="text-[10px] text-white opacity-80">●●●</span>
        </div>
      </div>

      {/* 피드 콘텐츠 */}
      <div className="relative h-full">
        <div className="absolute inset-0 bg-gradient-to-b from-indigo-900/60 via-gray-900 to-black">
          {/* 종목 배경 */}
          <div className="absolute inset-x-0 top-10 flex items-center justify-center opacity-20">
            <div className="h-32 w-48 rounded-2xl bg-gradient-to-br from-primary to-secondary" />
          </div>

          {/* 미니 캔들 차트 */}
          <div className="absolute left-4 right-4 top-16 flex items-end gap-1 opacity-60">
            {[18, 28, 22, 35, 25, 40, 30, 45, 38, 50, 42, 55].map((h, i) => (
              <div
                key={i}
                className={`flex-1 rounded-sm ${i % 3 === 0 ? "bg-red-400" : "bg-secondary"}`}
                style={{ height: `${h}px` }}
              />
            ))}
          </div>

          {/* 하단 오버레이 정보 */}
          <div className="absolute inset-x-0 bottom-20 px-4">
            <div className="mb-2 flex items-center gap-2">
              <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                005930
              </span>
              <span className="text-[11px] font-semibold text-secondary">+2.41%</span>
            </div>
            <p className="mb-1 text-[13px] font-bold leading-snug text-white">
              삼성전자, 지금 담아야 할까?
            </p>
            <p className="text-[11px] text-white/60">반도체 업황 회복 기대감 확대 중</p>
          </div>

          {/* 우측 사이드바 액션 */}
          <div className="absolute bottom-24 right-3 flex flex-col items-center gap-4">
            {[
              { icon: "❤️", label: "1.2K" },
              { icon: "💬", label: "234" },
              { icon: "📊", label: "투자" },
            ].map(({ icon, label }) => (
              <div key={label} className="flex flex-col items-center gap-0.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 backdrop-blur-sm">
                  <span className="text-base">{icon}</span>
                </div>
                <span className="text-[9px] text-white/70">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 하단 탭 */}
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-around border-t border-white/10 bg-black/80 px-2 py-2 backdrop-blur-sm">
          {[
            { icon: "🏠", label: "홈", active: false },
            { icon: "▶️", label: "피드", active: true },
            { icon: "👥", label: "그룹", active: false },
            { icon: "📈", label: "포트폴리오", active: false },
          ].map(({ icon, label, active }) => (
            <div key={label} className="flex flex-col items-center gap-0.5">
              <span className="text-sm">{icon}</span>
              <span
                className={`text-[9px] ${active ? "font-semibold text-white" : "text-white/50"}`}
              >
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>

    {/* 글로우 효과 */}
    <div className="absolute -bottom-8 left-1/2 h-32 w-44 -translate-x-1/2 rounded-full bg-primary/25 blur-3xl" />
    <div className="absolute -bottom-4 left-1/2 h-20 w-32 -translate-x-1/2 rounded-full bg-secondary/20 blur-2xl" />
  </div>
);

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
            className="mb-5 text-[36px] font-bold leading-tight text-[#111] sm:text-[44px]"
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
            className="mb-8 text-[16px] leading-relaxed text-gray-5"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            숏폼으로 투자 트렌드를 파악하고,
            <br className="hidden sm:block" />
            그룹을 만들어 함께 포트폴리오를 운영하세요.
          </motion.p>

          <motion.div
            className="flex flex-col items-center gap-3 sm:flex-row lg:items-start"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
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

          {/* 소셜 프루프 */}
          <motion.div
            className="mt-8 flex items-center justify-center gap-6 lg:justify-start"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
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
              <p className="text-[20px] font-bold text-[#111]">실시간</p>
              <p className="text-[12px] text-gray-5">포트폴리오</p>
            </div>
          </motion.div>
        </div>

        {/* 폰 목업 */}
        <motion.div
          className="flex-shrink-0"
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.2 }}
        >
          <PhoneMockup />
        </motion.div>
      </div>
    </section>
  );
};

export default LandingHero;
