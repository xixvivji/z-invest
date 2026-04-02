import { motion } from "framer-motion";

/* ── 피드 폰 목업 ───────────────────────────────── */
const FeedPhone = () => (
  <div className="relative mx-auto h-[540px] w-[256px]">
    <div className="absolute inset-0 rounded-[44px] bg-gradient-to-b from-gray-700 to-gray-900 shadow-2xl" />
    <div className="absolute inset-[3px] overflow-hidden rounded-[41px] bg-black">
      <img
        src="/images/landing_main1.png"
        alt="Z맘대로 피드 화면"
        className="h-full w-full object-cover object-top"
      />
    </div>
    <div className="absolute -bottom-8 left-1/2 h-28 w-40 -translate-x-1/2 rounded-full bg-primary/20 blur-3xl" />
  </div>
);

/* ── 포트폴리오 폰 목업 ──────────────────────────── */
const PortfolioPhone = () => (
  <div className="relative mx-auto h-[540px] w-[256px]">
    <div className="absolute inset-0 rounded-[44px] bg-gradient-to-b from-gray-600 to-gray-800 shadow-2xl" />
    <div className="absolute inset-[3px] overflow-hidden rounded-[41px] bg-[#F5F5F7]">
      <img
        src="/images/landing_main2.png"
        alt="Z맘대로 포트폴리오 화면"
        className="h-full w-full object-cover object-top"
      />
    </div>
  </div>
);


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
