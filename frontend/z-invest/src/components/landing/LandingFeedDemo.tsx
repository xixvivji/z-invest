import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const FEEDS = [
  {
    id: 1,
    code: "042660",
    name: "한화오션",
    change: "+3.82%",
    up: true,
    title: "한화오션, 지금 흐름 뭐시?",
    summary: "LNG선 수주 급증으로 조선업 슈퍼사이클 수혜 기대. 한화 그룹 시너지 본격화.",
    screenshot: "/images/landing_feed1.png",
    insights: [
      "LNG선 수주 급증으로 수주 잔고 역대 최고 수준",
      "에너지 사업 시너지로 신규 매출원 확보 기대",
      "조선업 슈퍼사이클 진입 신호, 장기 성장 모멘텀",
    ],
    likes: 2147,
    comments: 134,
    category: "코스피",
  },
  {
    id: 2,
    code: "006800",
    name: "미래에셋증권",
    change: "+2.14%",
    up: true,
    title: "스페이스X 지분 대박 한국 주식!",
    summary: "미래에셋의 스페이스X 지분 보유로 상장 기대감 급부상. 글로벌 대체투자 역량 재평가.",
    screenshot: "/images/landing_feed2.png",
    insights: [
      "스페이스X 상장 기대감으로 보유 지분 가치 급등",
      "미래에셋 그룹이 보유한 스페이스X 지분 주목",
      "스페이스X 상장 시 대규모 차익 실현 가능성",
    ],
    likes: 1893,
    comments: 112,
    category: "코스피",
  },
  {
    id: 3,
    code: "352820",
    name: "하이브",
    change: "+4.57%",
    up: true,
    title: "하이브 떡상신호",
    summary: "BTS 완전체 컴백 및 글로벌 투어 기대감. 위버스 플랫폼 MAU 성장세 지속.",
    screenshot: "/images/landing_feed3.png",
    insights: [
      "하이브 다시 움직이고 있다, 기술적 반등 신호",
      "글로벌 팬덤이 확장되며 위버스 MAU 신기록 경신",
      "이 흐름 다시 이어질 수 있다, 아티스트 컴백 기대",
    ],
    likes: 3421,
    comments: 208,
    category: "코스피",
  },
];

const CATEGORIES = ["전체", "코스피", "코스닥", "ETF"];

const LandingFeedDemo = () => {
  const [activeIdx, setActiveIdx] = useState(0);
  const feed = FEEDS[activeIdx];

  return (
    <section className="overflow-hidden bg-gray-1 py-24">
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
            숏폼 피드
          </span>
          <h2 className="mb-4 text-[28px] font-bold text-[#111] sm:text-[34px]">
            스크롤 하나로 오늘의 종목 인사이트
          </h2>
          <p className="text-[15px] leading-relaxed text-gray-5">
            전문가 숏폼을 보고, AI 요약으로 핵심만 빠르게 파악하세요.
            <br className="hidden sm:block" />
            좋아요 · 댓글로 투자자들과 소통할 수 있습니다.
          </p>
        </motion.div>

        <div className="flex flex-col items-center gap-10 lg:flex-row lg:items-start lg:gap-16">
          {/* 피드 목록 (좌측) */}
          <motion.div
            className="w-full max-w-[320px] space-y-3 lg:w-64"
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-[12px] font-semibold text-gray-5">종목 선택</p>
            {FEEDS.map((item, i) => (
              <motion.button
                key={item.id}
                type="button"
                onClick={() => setActiveIdx(i)}
                whileTap={{ scale: 0.97 }}
                className={`w-full cursor-pointer rounded-[24px] border p-4 text-left transition-all duration-200 ${
                  activeIdx === i
                    ? "border-primary bg-white shadow-[0_10px_22px_rgba(84,43,233,0.12)]"
                    : "border-[#E6E8EE] bg-white hover:border-primary/30 hover:bg-gray-1"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className={`flex h-9 w-9 items-center justify-center rounded-[12px] text-[12px] font-bold transition-colors duration-200 ${
                      activeIdx === i ? "bg-primary text-white" : "bg-[#F0EEFF] text-primary"
                    }`}>
                      {item.name[0]}
                    </div>
                    <div>
                      <p className="text-[13px] font-semibold text-[#2B3040]">{item.name}</p>
                      <p className="text-[10px] text-[#8B92A3]">{item.code}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[12px] font-semibold ${item.up ? "text-secondary" : "text-red-500"}`}>
                      {item.change}
                    </span>
                    <span className={`text-[15px] transition-all duration-200 ${
                      activeIdx === i ? "text-primary" : "text-gray-3"
                    }`}>›</span>
                  </div>
                </div>
                {activeIdx === i && (
                  <p className="mt-2 line-clamp-1 text-[11px] text-gray-5">{item.title}</p>
                )}
              </motion.button>
            ))}

            {/* 카테고리 필터 */}
            <div className="pt-2">
              <p className="mb-2 text-[12px] font-semibold text-gray-5">카테고리</p>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat, i) => (
                  <span
                    key={cat}
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                      i === 0
                        ? "bg-primary text-white"
                        : "bg-white border border-gray-3 text-gray-5"
                    }`}
                  >
                    {cat}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>

          {/* 피드 폰 목업 (중앙) */}
          <motion.div
            className="flex-shrink-0"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <div className="relative mx-auto h-[540px] w-[256px]">
              <div className="absolute inset-0 rounded-[28px] bg-gradient-to-b from-gray-700 to-gray-900 shadow-2xl" />
              <div className="absolute inset-[3px] overflow-hidden rounded-[25px] bg-black">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={feed.id}
                    src={feed.screenshot}
                    alt={feed.name}
                    className="h-full w-full object-cover object-top"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  />
                </AnimatePresence>
              </div>
              <div className="absolute -bottom-8 left-1/2 h-28 w-44 -translate-x-1/2 rounded-full bg-primary/20 blur-3xl" />
            </div>
          </motion.div>

          {/* 우측 설명 */}
          <motion.div
            className="flex-1 space-y-5 text-center lg:text-left"
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            {[
              {
                icon: "▶️",
                title: "숏폼으로 빠르게 파악",
                desc: "30초 영상으로 오늘의 주요 종목 이슈를 한눈에 확인하세요.",
              },
              {
                icon: "🤖",
                title: "AI 인사이트 요약",
                desc: "복잡한 차트와 뉴스를 AI가 핵심 3가지로 요약해 드립니다.",
              },
              {
                icon: "❤️",
                title: "투자자 커뮤니티",
                desc: "좋아요, 댓글로 다른 투자자들과 의견을 나눠보세요.",
              },
              {
                icon: "💰",
                title: "소액 바로 투자",
                desc: "영상 시청 중 관심 종목에 바로 소액 투자를 시작할 수 있습니다.",
              },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-3 text-left">
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-2xl bg-primary-4 text-xl">
                  {item.icon}
                </div>
                <div>
                  <p className="font-semibold text-[#111]">{item.title}</p>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-gray-5">{item.desc}</p>
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default LandingFeedDemo;
