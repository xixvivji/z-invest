import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const GROUPS = [
  {
    id: 1,
    name: "AI 테마 투자 클럽",
    accountNum: "0123-4567-8901",
    cash: 2450000,
    members: 5,
    isLeader: true,
    status: "ACTIVE",
    dDay: "D-12",
    profit: "+12.4%",
    up: true,
    holdings: [
      { code: "005930", name: "삼성전자", qty: 15, rate: 8.4, up: true },
      { code: "035720", name: "카카오", qty: 8, rate: 4.2, up: true },
      { code: "005380", name: "현대차", qty: 5, rate: -1.3, up: false },
    ],
  },
  {
    id: 2,
    name: "배당주 장기 투자",
    accountNum: "0987-6543-2101",
    cash: 1820000,
    members: 8,
    isLeader: false,
    status: "ACTIVE",
    dDay: "D-45",
    profit: "+7.8%",
    up: true,
    holdings: [
      { code: "017670", name: "SK텔레콤", qty: 10, rate: 3.2, up: true },
      { code: "030200", name: "KT", qty: 20, rate: 2.1, up: true },
    ],
  },
];

const PROPOSALS = [
  {
    id: 1,
    groupName: "AI 테마 투자 클럽",
    proposer: "방장",
    stock: "삼성전자",
    code: "005930",
    action: "매수",
    amount: 200000,
    status: "IN_PROGRESS",
    votes: { agree: 3, total: 5 },
  },
];

const LandingGroupSection = () => {
  const [activeGroup, setActiveGroup] = useState(0);
  const [voted, setVoted] = useState<"agree" | "reject" | null>(null);

  return (
    <section className="bg-white py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col items-center gap-14 lg:flex-row lg:items-start">

          {/* 좌측 텍스트 */}
          <motion.div
            className="flex-1 text-center lg:text-left"
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ duration: 0.6 }}
          >
            <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-purple-100 px-4 py-1.5 text-[13px] font-semibold text-purple-600">
              그룹 공동 투자
            </span>
            <h2 className="mb-5 text-[28px] font-bold leading-snug text-[#111] sm:text-[34px]">
              혼자보다 함께,
              <br />
              <span className="bg-[linear-gradient(90deg,#542BE9,#2DC98E)] bg-clip-text text-transparent">
                더 스마트한 투자
              </span>
            </h2>
            <p className="mb-8 max-w-md text-[15px] leading-relaxed text-gray-5 mx-auto lg:mx-0">
              마음 맞는 사람들과 그룹을 만들어 공동 포트폴리오를 운영하세요.
              투자 제안을 올리고 멤버들의 동의를 받아 함께 매수·매도합니다.
            </p>

            {[
              {
                icon: "🚀",
                title: "그룹 생성 & 초대",
                desc: "테마별 투자 그룹을 만들고 친구들을 초대하세요. 비밀번호 설정도 가능합니다.",
              },
              {
                icon: "📋",
                title: "투자 제안 & 투표",
                desc: "종목 매수·매도를 제안하고 멤버 과반수 동의 시 자동으로 체결됩니다.",
              },
              {
                icon: "📊",
                title: "공동 수익 관리",
                desc: "그룹 포트폴리오 수익을 실시간으로 확인하고 수익을 공정하게 분배합니다.",
              },
            ].map((item) => (
              <div key={item.title} className="mb-5 flex items-start gap-3 text-left">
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

          {/* 우측 그룹 목업 */}
          <motion.div
            className="w-full max-w-[360px] flex-shrink-0 space-y-4"
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ duration: 0.6, delay: 0.15 }}
          >
            {/* 그룹 카드들 — 실제 서비스: rounded-[30px] border-[#E6E8EE] */}
            {GROUPS.map((g, i) => (
              <motion.button
                key={g.id}
                type="button"
                onClick={() => setActiveGroup(i)}
                whileTap={{ scale: 0.97 }}
                className={`w-full cursor-pointer rounded-[30px] border p-4 text-left transition-all duration-200 ${
                  activeGroup === i
                    ? "border-primary bg-white shadow-[0_14px_30px_rgba(84,43,233,0.10)]"
                    : "border-[#E6E8EE] bg-white hover:border-primary/30 hover:bg-[#FAFAFF]"
                }`}
              >
                <div className="flex items-center gap-3">
                  {/* 그룹 아이콘 */}
                  <div className={`flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-[18px] text-[20px] font-bold transition-colors duration-200 ${
                    activeGroup === i ? "bg-primary text-white" : "bg-[#F0EEFF] text-primary"
                  }`}>
                    {g.name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="mb-1 flex items-center gap-1.5">
                      <span className="rounded-full bg-[#F0EEFF] px-2 py-0.5 text-[10px] font-semibold text-[#8D84F4]">
                        {g.isLeader ? "방장" : "멤버"}
                      </span>
                      <span className="rounded-full bg-[#EEF1F6] px-2 py-0.5 text-[10px] font-semibold text-[#6A7083]">
                        진행중
                      </span>
                    </div>
                    <p className="text-[15px] font-semibold text-[#2B3040]">{g.name}</p>
                    <p className="text-[12px] text-[#8B92A3]">{g.accountNum}</p>
                    <div className="mt-0.5 flex items-center gap-2">
                      <p className="text-[12px] text-[#6A7083]">
                        잔액 ₩{(g.cash / 10000).toFixed(0)}만 · 멤버 {g.members}명
                      </p>
                      <span className="text-[11px] font-semibold text-[#6A7083]">{g.dDay}</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className={`text-[14px] font-bold ${g.up ? "text-secondary" : "text-red-500"}`}>
                      {g.profit}
                    </span>
                    <span className={`text-[15px] transition-all duration-200 ${
                      activeGroup === i ? "text-primary" : "text-gray-3"
                    }`}>›</span>
                  </div>
                </div>
              </motion.button>
            ))}

            {/* 모임 추가 카드 — 실제 서비스: border-dashed border-[#D8D4F7] bg-[#FAF8FF] */}
            <div className="flex w-full items-center gap-3 rounded-[30px] border-2 border-dashed border-[#D8D4F7] bg-[#FAF8FF] p-4">
              <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-[18px] bg-[#F0EEFF] text-xl text-[#8B84F4]">
                ＋
              </div>
              <div>
                <p className="text-[14px] font-semibold text-[#8B84F4]">모임 추가</p>
                <p className="text-[12px] text-[#B0A9F0]">새로운 투자 그룹을 만들어보세요</p>
              </div>
            </div>

            {/* 투자 제안 카드 */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeGroup}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="rounded-[24px] border border-[#E6E8EE] bg-white p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-[13px] font-bold text-[#2B3040]">최근 투자 제안</p>
                  <span className="rounded-full bg-[#EEF6FF] px-2.5 py-0.5 text-[10px] font-semibold text-[#4F79D7]">
                    진행 중
                  </span>
                </div>

                <div className="mb-3 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-[14px] bg-[#F0EEFF] text-[12px] font-bold text-primary">
                    삼
                  </div>
                  <div>
                    <p className="text-[13px] font-semibold text-[#2B3040]">삼성전자 매수</p>
                    <p className="text-[11px] text-[#8B92A3]">005930 · ₩200,000 · 방장 제안</p>
                  </div>
                </div>

                {/* 투표 진행 바 */}
                <div className="mb-3">
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-[11px] text-gray-5">
                      동의 {voted === "agree" ? PROPOSALS[0].votes.agree + 1 : PROPOSALS[0].votes.agree}/{PROPOSALS[0].votes.total}
                    </span>
                    <span className="text-[11px] text-gray-5">
                      {Math.round(((voted === "agree" ? PROPOSALS[0].votes.agree + 1 : PROPOSALS[0].votes.agree) / PROPOSALS[0].votes.total) * 100)}%
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-gray-2">
                    <motion.div
                      className="h-full rounded-full bg-primary"
                      animate={{
                        width: `${Math.round(((voted === "agree" ? PROPOSALS[0].votes.agree + 1 : PROPOSALS[0].votes.agree) / PROPOSALS[0].votes.total) * 100)}%`
                      }}
                      transition={{ duration: 0.4 }}
                    />
                  </div>
                </div>

                {/* 동의/거절 버튼 — 실제 서비스 스타일 */}
                <div className="flex gap-2">
                  <motion.button
                    type="button"
                    onClick={() => setVoted(voted === "reject" ? null : "reject")}
                    whileTap={{ scale: 0.94 }}
                    className={`flex-1 cursor-pointer rounded-xl py-2.5 text-[13px] font-semibold transition-colors ${
                      voted === "reject"
                        ? "border border-red-200 bg-red-50 text-red-500"
                        : "border border-[#DFE0E5] bg-[#F7F8FB] text-[#5E6475] hover:bg-[#F0F1F5]"
                    }`}
                  >
                    거절
                  </motion.button>
                  <motion.button
                    type="button"
                    onClick={() => setVoted(voted === "agree" ? null : "agree")}
                    whileTap={{ scale: 0.94 }}
                    className={`flex-1 cursor-pointer rounded-xl py-2.5 text-[13px] font-semibold transition-colors ${
                      voted === "agree"
                        ? "bg-primary-1 text-white"
                        : "bg-primary text-white hover:bg-primary-1"
                    }`}
                  >
                    {voted === "agree" ? "동의 완료 ✓" : "동의"}
                  </motion.button>
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default LandingGroupSection;
