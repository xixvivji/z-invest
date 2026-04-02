import { motion } from "framer-motion";

interface LandingCTAProps {
  onInstallApp: () => void;
  onContinueWeb: () => void;
}

const LandingCTA = ({ onInstallApp, onContinueWeb }: LandingCTAProps) => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary-1 to-[#7C7FD8] py-24">
      {/* 배경 장식 */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-[10%] -top-[20%] h-[50vh] w-[50vw] rounded-full bg-white/5" />
        <div className="absolute -bottom-[20%] -right-[10%] h-[50vh] w-[50vw] rounded-full bg-secondary/10" />
      </div>

      <div className="relative mx-auto max-w-2xl px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.4 }}
          transition={{ duration: 0.6 }}
        >
          <p className="mb-3 text-[14px] font-semibold text-white/60">지금 시작하세요</p>
          <h2 className="mb-5 text-[30px] font-bold leading-tight text-white sm:text-[38px]">
            Z맘대로와 함께
            <br />
            스마트하게 투자하세요
          </h2>
          <p className="mb-10 text-[15px] leading-relaxed text-white/70">
            숏폼으로 배우고, 그룹으로 함께 투자하고,
            <br className="hidden sm:block" />
            실시간으로 자산을 관리하세요.
          </p>

          <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={onInstallApp}
              className="w-full rounded-2xl bg-white px-8 py-4 text-[16px] font-semibold text-primary shadow-lg transition-opacity hover:opacity-90 active:opacity-80 sm:w-auto"
            >
              앱으로 시작하기
            </button>
            <button
              type="button"
              onClick={onContinueWeb}
              className="w-full rounded-2xl border-2 border-white/30 bg-transparent px-8 py-4 text-[16px] font-semibold text-white transition-colors hover:bg-white/10 active:bg-white/20 sm:w-auto"
            >
              웹으로 계속하기
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default LandingCTA;
