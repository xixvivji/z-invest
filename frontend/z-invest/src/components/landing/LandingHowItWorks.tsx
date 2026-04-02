import { motion } from "framer-motion";

/* ── 단계별 목업 ─────────────────────────────────── */

const Step1Mockup = () => (
  <div className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
    <p className="text-[12px] font-bold text-[#111]">간편 회원가입</p>
    <div className="space-y-2">
      {["이메일", "닉네임", "비밀번호"].map((label) => (
        <div key={label} className="rounded-xl bg-gray-1 px-3 py-2.5">
          <p className="text-[10px] text-gray-5">{label}</p>
          <div className="mt-0.5 h-2.5 w-20 rounded-full bg-gray-3" />
        </div>
      ))}
    </div>
    <button className="w-full rounded-xl bg-primary py-2.5 text-[12px] font-semibold text-white">
      시작하기
    </button>
  </div>
);

const Step2Mockup = () => (
  <div className="space-y-2.5 rounded-2xl bg-white p-4 shadow-sm">
    {/* AI 추천 배지 */}
    <div className="flex items-center gap-2">
      <span className="rounded-full bg-primary-4 px-2.5 py-1 text-[10px] font-semibold text-primary">
        🤖 AI 맞춤 추천
      </span>
    </div>
    {/* 추천 숏폼 카드 */}
    {[
      { ticker: "005930", title: "삼성전자 실적 전망 분석", ai: "상승 가능성 높음", positive: true },
      { ticker: "035420", title: "NAVER 신사업 성장 스토리", ai: "관심도 급상승", positive: true },
    ].map((item, i) => (
      <div key={i} className="flex items-center gap-3 rounded-xl bg-gray-1 p-2.5">
        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20">
          <span className="text-xs font-bold text-primary">{item.ticker.slice(0, 1)}</span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[11px] font-semibold text-[#111]">{item.title}</p>
          <p className={`text-[10px] font-medium ${item.positive ? "text-secondary" : "text-red-400"}`}>
            {item.ai}
          </p>
        </div>
        <span className="text-base">▶️</span>
      </div>
    ))}
    {/* AI 한줄 요약 */}
    <div className="rounded-xl border border-primary/20 bg-primary-4 px-3 py-2">
      <p className="text-[10px] leading-relaxed text-primary">
        💡 내 관심 종목 기반으로 AI가 오늘의 숏폼을 추천했어요.
      </p>
    </div>
  </div>
);

const Step3Mockup = () => (
  <div className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
    <div className="flex items-center justify-between">
      <p className="text-[12px] font-bold text-[#111]">그룹 투자 현황</p>
      <span className="rounded-full bg-secondary/10 px-2 py-0.5 text-[10px] font-semibold text-secondary">
        +18.3%
      </span>
    </div>
    <div className="grid grid-cols-2 gap-2">
      {[
        { name: "삼성전자", alloc: "40%", gain: "+8.4%", color: "bg-primary/10" },
        { name: "카카오", alloc: "30%", gain: "+5.2%", color: "bg-secondary/10" },
        { name: "현대차", alloc: "20%", gain: "+3.1%", color: "bg-blue-100" },
        { name: "현금", alloc: "10%", gain: "-", color: "bg-gray-2" },
      ].map((item) => (
        <div key={item.name} className={`rounded-xl ${item.color} px-3 py-2`}>
          <p className="text-[10px] font-bold text-[#111]">{item.name}</p>
          <p className="text-[9px] text-gray-5">{item.alloc}</p>
          <p className={`text-[10px] font-semibold ${item.gain.startsWith("+") ? "text-secondary" : "text-gray-5"}`}>
            {item.gain}
          </p>
        </div>
      ))}
    </div>
  </div>
);

/* ── 단계 데이터 ─────────────────────────────────── */

const STEPS = [
  {
    num: "01",
    icon: "✍️",
    title: "회원가입 & 계좌 개설",
    description:
      "간편한 회원가입 후 가상 투자 계좌를 개설하세요. 복잡한 절차 없이 바로 투자를 시작할 수 있습니다.",
    mockup: <Step1Mockup />,
  },
  {
    num: "02",
    icon: "🤖",
    title: "AI 추천 숏폼으로 인사이트 흡수",
    description:
      "관심 종목과 투자 성향을 분석한 AI가 맞춤 숏폼 콘텐츠를 추천해 줍니다. 스크롤 하나로 오늘의 핵심 투자 정보를 빠르게 파악하세요.",
    mockup: <Step2Mockup />,
  },
  {
    num: "03",
    icon: "🤝",
    title: "그룹 만들어 함께 투자",
    description:
      "마음 맞는 사람들과 그룹을 만들고 공동 포트폴리오를 운영해보세요. 혼자보다 함께가 더 강합니다.",
    mockup: <Step3Mockup />,
  },
];

const LandingHowItWorks = () => {
  return (
    <section className="bg-white py-24">
      <div className="mx-auto max-w-6xl px-6">
        {/* 섹션 헤더 */}
        <motion.div
          className="mb-16 text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 0.5 }}
        >
          <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-secondary/10 px-4 py-1.5 text-[13px] font-semibold text-secondary">
            간단한 3단계
          </span>
          <h2 className="mb-4 text-[28px] font-bold text-[#111] sm:text-[34px]">
            이렇게 시작해요
          </h2>
          <p className="text-[15px] leading-relaxed text-gray-5">
            가입부터 그룹 투자까지, 단 3단계면 충분합니다
          </p>
        </motion.div>

        {/* 단계 목록 */}
        <div className="space-y-20">
          {STEPS.map((step, index) => {
            const isEven = index % 2 === 0;
            return (
              <motion.div
                key={step.num}
                className={`flex flex-col items-center gap-10 lg:flex-row lg:items-center ${
                  isEven ? "" : "lg:flex-row-reverse"
                }`}
                initial={{ opacity: 0, x: isEven ? -50 : 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: false, amount: 0.25 }}
                transition={{ duration: 0.6 }}
              >
                {/* 텍스트 */}
                <div className="flex-1 text-center lg:text-left">
                  <div className="mb-4 flex items-center justify-center gap-3 lg:justify-start">
                    <span className="text-[56px] font-black leading-none text-primary/8 select-none">
                      {step.num}
                    </span>
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-4 text-2xl">
                      {step.icon}
                    </div>
                  </div>
                  <h3 className="mb-3 text-[22px] font-bold text-[#111]">{step.title}</h3>
                  <p className="mx-auto max-w-sm text-[15px] leading-relaxed text-gray-5 lg:mx-0">
                    {step.description}
                  </p>
                </div>

                {/* 목업 */}
                <motion.div
                  className="w-full max-w-[340px] flex-shrink-0"
                  initial={{ opacity: 0, scale: 0.93 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: false, amount: 0.25 }}
                  transition={{ duration: 0.5, delay: 0.15 }}
                >
                  <div className="rounded-[28px] bg-gray-1 p-6 shadow-sm">
                    {step.mockup}
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default LandingHowItWorks;
