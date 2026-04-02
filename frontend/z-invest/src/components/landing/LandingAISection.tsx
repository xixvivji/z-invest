import { motion } from "framer-motion";

const AI_FEATURES = [
  {
    id: 1,
    screenshot: "/images/landing_ai1.png",
    alt: "AI 리포트 상세 화면",
    badge: "AI 리포트",
    title: "종목별 AI 분석 리포트",
    desc: "매수·보유·매도 의견부터 목표 주가까지, AI가 종목을 심층 분석한 리포트를 한눈에 확인하세요.",
    bg: "from-[#EEF0FF] to-[#F5F7FF]",
  },
  {
    id: 2,
    screenshot: "/images/landing_ai2.png",
    alt: "AI 투자 도우미 화면",
    badge: "실시간 신호",
    title: "위험 신호 & 뉴스 요약",
    desc: "AI가 실시간으로 위험 신호를 감지하고, 최신 뉴스를 요약해 투자 판단에 필요한 정보를 즉시 전달합니다.",
    bg: "from-[#FFF4EC] to-[#FFF9F5]",
  },
  {
    id: 3,
    screenshot: "/images/landing_ai3.png",
    alt: "AI 상세 분석 리포트 화면",
    badge: "심층 분석",
    title: "5가지 관점 종합 분석",
    desc: "성장성·재무 건전성·뉴스·경쟁사·목표주가까지 5가지 관점으로 종목을 입체적으로 분석해 드립니다.",
    bg: "from-[#EDFAF4] to-[#F5FDF9]",
  },
];

const LandingAISection = () => {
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
          <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-4 py-1.5 text-[13px] font-semibold text-emerald-600">
            AI 종목 분석
          </span>
          <h2 className="mb-4 text-[28px] font-bold text-[#111] sm:text-[34px]">
            AI가 분석해주는
            <br />
            <span className="bg-[linear-gradient(90deg,#542BE9,#2DC98E)] bg-clip-text text-transparent">
              나만의 투자 리포트
            </span>
          </h2>
          <p className="text-[15px] leading-relaxed text-gray-5">
            복잡한 재무제표와 뉴스를 AI가 읽고, 핵심만 뽑아 쉽게 전달합니다.
            <br className="hidden sm:block" />
            투자 초보도 전문가처럼 판단할 수 있습니다.
          </p>
        </motion.div>

        {/* 카드 3개 그리드 */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {AI_FEATURES.map((item, i) => (
            <motion.div
              key={item.id}
              className="overflow-hidden rounded-[28px] border border-[#E6E8EE] bg-white shadow-sm"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
            >
              {/* 이미지 영역 — 고정 높이, object-contain으로 사진 전체 표시 */}
              <div className={`relative flex h-[400px] items-center justify-center bg-gradient-to-b ${item.bg} p-4`}>
                <img
                  src={item.screenshot}
                  alt={item.alt}
                  className="h-full w-auto max-w-full object-contain drop-shadow-xl"
                  style={{ borderRadius: "16px" }}
                />
              </div>

              {/* 텍스트 영역 */}
              <div className="p-5">
                <span className="mb-2 inline-flex items-center rounded-full bg-primary-4 px-3 py-1 text-[11px] font-semibold text-primary">
                  {item.badge}
                </span>
                <p className="mb-1.5 text-[16px] font-bold text-[#111]">{item.title}</p>
                <p className="text-[13px] leading-relaxed text-gray-5">{item.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* 하단 강조 문구 */}
        <motion.div
          className="mt-12 text-center"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.5 }}
          transition={{ duration: 0.5 }}
        >
          <p className="text-[14px] text-gray-5">
            투자 판단은 본인에게 있습니다. AI 분석은 참고 자료로 활용하세요.
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default LandingAISection;
