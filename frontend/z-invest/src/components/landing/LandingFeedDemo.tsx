import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const FEEDS = [
  {
    id: 1,
    code: "005930",
    name: "삼성전자",
    change: "+2.41%",
    price: "82,400",
    up: true,
    title: "삼성전자, 하반기 반도체 수요 회복 신호",
    summary: "메모리 반도체 고정거래가격 상승 전환. HBM 공급 확대로 실적 개선 기대.",
    insights: [
      "HBM3E 공급 계약 확대로 수익성 개선 전망",
      "3분기 영업이익 컨센서스 대비 상향 가능성",
      "외국인 순매수 전환 추세 지속 중",
    ],
    likes: 1284,
    comments: 87,
    category: "코스피",
  },
  {
    id: 2,
    code: "035720",
    name: "카카오",
    change: "+1.87%",
    price: "43,250",
    up: true,
    title: "카카오, AI 기반 신사업 성장 스토리",
    summary: "카카오톡 AI 어시스턴트 출시 임박. 광고 매출 회복세와 맞물려 재평가 기대.",
    insights: [
      "카카오 AI 어시스턴트 베타 테스트 긍정적 반응",
      "광고 매출 YoY +14% 성장, 모멘텀 유지",
      "2분기 흑자 전환 성공 후 3분기도 흑자 유지 전망",
    ],
    likes: 934,
    comments: 63,
    category: "코스피",
  },
  {
    id: 3,
    code: "373220",
    name: "LG에너지솔루션",
    change: "-0.82%",
    price: "386,000",
    up: false,
    title: "LG엔솔, 북미 배터리 공장 본격 가동",
    summary: "미국 IRA 보조금 수혜 본격화. 원가 절감 효과로 수익성 개선 기대되나 단기 변동성 주의.",
    insights: [
      "북미 신규 공장 가동률 70% 돌파, 수익 기여 확대",
      "IRA 세액공제 연간 2,400억원 규모 인식 예상",
      "단기 공급 과잉 우려로 주가 변동성 존재",
    ],
    likes: 712,
    comments: 41,
    category: "코스피",
  },
];

const CATEGORIES = ["전체", "코스피", "코스닥", "ETF"];

const LandingFeedDemo = () => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [showInsight, setShowInsight] = useState(false);
  const [likedId, setLikedId] = useState<number | null>(null);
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
                onClick={() => { setActiveIdx(i); setShowInsight(false); }}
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
            <div className="relative mx-auto h-[580px] w-[280px]">
              <div className="absolute inset-0 rounded-[44px] bg-gradient-to-b from-gray-700 to-gray-900 shadow-2xl" />
              <div className="absolute inset-[3px] overflow-hidden rounded-[41px] bg-[#222222]">
                {/* 노치 */}
                <div className="absolute left-1/2 top-0 z-20 h-6 w-24 -translate-x-1/2 rounded-b-2xl bg-[#222222]" />

                {/* 상태바 */}
                <div className="flex items-center justify-between px-5 pb-1 pt-2 relative z-10">
                  <span className="text-[10px] font-medium text-white">9:41</span>
                  <span className="text-[10px] text-white/70">●●●</span>
                </div>

                {/* 탭 */}
                <div className="relative z-10 flex items-center justify-center gap-5 pb-2">
                  {["추천", "팔로잉", "공식"].map((tab, i) => (
                    <div key={tab} className="relative flex flex-col items-center">
                      <span className={`text-[11px] font-semibold ${i === 0 ? "text-white" : "text-white/40"}`}>
                        {tab}
                      </span>
                      {i === 0 && (
                        <div className="mt-0.5 h-[3px] w-8 rounded-full bg-primary shadow-[0_0_8px_rgba(84,43,233,0.8)]" />
                      )}
                    </div>
                  ))}
                </div>

                {/* 비디오 영역 */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={feed.id}
                    className="absolute inset-x-0 bottom-14 top-16"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    {/* 배경 그래디언트 */}
                    <div
                      className={`absolute inset-0 ${
                        feed.up
                          ? "bg-gradient-to-b from-indigo-900/60 via-gray-900 to-black"
                          : "bg-gradient-to-b from-red-900/30 via-gray-900 to-black"
                      }`}
                    />

                    {/* 미니 차트 */}
                    <div className="absolute left-4 right-4 top-6 opacity-50">
                      <svg viewBox="0 0 200 50" className="h-12 w-full">
                        {feed.up ? (
                          <>
                            <polyline
                              points="0,40 40,35 80,30 120,20 160,12 200,5"
                              fill="none"
                              stroke="#2DC98E"
                              strokeWidth="1.5"
                            />
                            <path
                              d="M0,40 40,35 80,30 120,20 160,12 200,5 L200,50 L0,50 Z"
                              fill="rgba(45,201,142,0.08)"
                            />
                          </>
                        ) : (
                          <>
                            <polyline
                              points="0,10 40,15 80,20 120,28 160,36 200,44"
                              fill="none"
                              stroke="#EF4444"
                              strokeWidth="1.5"
                            />
                            <path
                              d="M0,10 40,15 80,20 120,28 160,36 200,44 L200,50 L0,50 Z"
                              fill="rgba(239,68,68,0.06)"
                            />
                          </>
                        )}
                      </svg>
                    </div>

                    {/* 주식 정보 오버레이 */}
                    <div className="absolute bottom-4 left-3 right-12">
                      {/* 종목 태그 — 실제 서비스 스타일 */}
                      <div className="mb-1.5 inline-flex items-center rounded-[4px] border border-white/10 bg-white/10 px-2 py-1">
                        <span className="text-[11px] font-semibold text-white">{feed.code}</span>
                      </div>
                      <p className="text-[20px] font-bold text-white">{feed.name}</p>
                      <p className="text-[13px] font-semibold text-white/80">
                        ₩{feed.price}
                        <span className={`ml-2 text-[12px] ${feed.up ? "text-secondary" : "text-red-400"}`}>
                          {feed.change}
                        </span>
                      </p>
                      <p className="mt-1 text-[11px] leading-snug text-white/60">{feed.summary}</p>

                      {/* AI 인사이트 토글 */}
                      <motion.button
                        type="button"
                        onClick={() => setShowInsight(!showInsight)}
                        whileTap={{ scale: 0.94 }}
                        className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-primary/30 px-3 py-1 backdrop-blur-sm transition-colors hover:bg-primary/50"
                      >
                        <span className="text-[10px]">🤖</span>
                        <span className="text-[10px] font-semibold text-white">
                          {showInsight ? "AI 인사이트 닫기" : "AI 인사이트 보기"}
                        </span>
                        <motion.span
                          animate={{ rotate: showInsight ? 180 : 0 }}
                          transition={{ duration: 0.25 }}
                          className="text-[9px] text-white/80"
                        >
                          ▾
                        </motion.span>
                      </motion.button>

                      {/* AI 인사이트 패널 */}
                      <AnimatePresence>
                        {showInsight && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-2 overflow-hidden rounded-xl bg-black/60 p-2.5 backdrop-blur-sm"
                          >
                            {feed.insights.map((ins, i) => (
                              <div key={i} className="flex items-start gap-1.5 py-0.5">
                                <span className="mt-0.5 text-[9px] text-secondary">•</span>
                                <span className="text-[10px] leading-snug text-white/80">{ins}</span>
                              </div>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* 우측 액션 */}
                    <div className="absolute bottom-6 right-2 flex flex-col items-center gap-3">
                      <div className="flex flex-col items-center gap-0.5">
                        <motion.button
                          type="button"
                          onClick={() => setLikedId(likedId === feed.id ? null : feed.id)}
                          whileTap={{ scale: 0.75 }}
                          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/10 shadow-lg backdrop-blur-sm hover:bg-white/20 transition-colors"
                        >
                          <span className="text-base">{likedId === feed.id ? "❤️" : "🤍"}</span>
                        </motion.button>
                        <span className="text-[9px] font-bold text-white">
                          {likedId === feed.id ? feed.likes + 1 : feed.likes}
                        </span>
                      </div>
                      <div className="flex flex-col items-center gap-0.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 shadow-lg backdrop-blur-sm">
                          <span className="text-base">💬</span>
                        </div>
                        <span className="text-[9px] font-bold text-white">{feed.comments}</span>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>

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
