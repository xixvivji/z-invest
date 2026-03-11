import { useNavigate } from "react-router-dom";
import approveIcon from "@/shared/assets/icons/approve.svg";
import rejectIcon from "@/shared/assets/icons/reject.svg";
import { Header } from "@/widgets/header/Header";

const proposal = {
  proposer: "민수",
  stockName: "대한항공",
  symbol: "KAL",
  shares: 2,
  amountKRW: 180_000,
  submittedAt: "2시간 전 제안됨",
  reason:
    "최근 유가 하락세와 해외 여행 수요 폭증으로 4분기 실적 개선이 기대됩니다. 현재 주가가 저평가 구간이라 판단되어 소액 매수를 제안합니다.",
  approveCount: 2,
  pendingCount: 1,
  aiRiskItems: [
    "환율 변동성에 따른 외화 부채 상환 부담이 존재함",
    "항공유 가격의 단기적 반등 가능성이 리스크 요인임",
    "글로벌 경기 침체 우려로 인한 프리미엄 좌석 수요 확인 필요",
  ],
} as const;

const voterAvatars = [
  "https://i.pravatar.cc/96?img=12",
  "https://i.pravatar.cc/96?img=32",
  "https://i.pravatar.cc/96?img=45",
] as const;

const GroupAccountVoteProgressPage = () => {
  const navigate = useNavigate();
  const totalCount = proposal.approveCount + proposal.pendingCount;
  const progress =
    totalCount === 0 ? 0 : (proposal.approveCount / totalCount) * 100;

  return (
    <div className="bg-white">
      <Header title="투표 진행" />

      <main className="mx-auto flex w-full max-w-[420px] flex-col gap-4 px-4 pb-4 pt-[84px]">
        <section className="px-1">
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-[18px] bg-[#F3D9CE]">
              <img
                src={voterAvatars[1]}
                alt={proposal.proposer}
                className="h-12 w-12 rounded-[14px] object-cover"
              />
            </div>

            <div>
              <p className="text-[15px] font-bold text-[#70707D]">
                {proposal.proposer}님의 제안
              </p>
              <p className="mt-1 text-[14px] font-medium text-[#B0B0B8]">
                {proposal.submittedAt}
              </p>
            </div>
          </div>

          <h1 className="mt-4 text-[24px] font-extrabold tracking-[-0.04em] text-[#2C2C31]">
            {proposal.stockName} 주식 {proposal.shares}주 매수
          </h1>
        </section>

        <section className="rounded-[20px] bg-[#F3F3F4] px-4 py-5">
          <p className="text-[14px] font-semibold leading-8 text-[#4F5057]">
            {proposal.reason}
          </p>
        </section>

        <section className="rounded-[20px] bg-[#F3F3F4] px-4 py-5">
          <p className="text-[16px] font-extrabold text-[#8B84F7]">
            ✦ AI 리스크 분석
          </p>

          <ul className="mt-3 space-y-1 text-[14px] font-semibold leading-7 text-[#64656D]">
            {proposal.aiRiskItems.map((item) => (
              <li key={item}>• {item}</li>
            ))}
          </ul>
        </section>

        <section className="rounded-[24px] border border-[#E7E5DF] bg-white px-5 py-5 shadow-[0_8px_24px_rgba(44,49,67,0.04)]">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-extrabold text-[#2A2E3D]">
              투표 현황
            </h2>

            <div className="flex items-center">
              {voterAvatars.slice(0, 2).map((avatar, index) => (
                <img
                  key={avatar}
                  src={avatar}
                  alt=""
                  className={`h-8 w-8 rounded-full border-2 border-white object-cover ${
                    index === 0 ? "" : "-ml-2"
                  }`}
                />
              ))}
              <span className="-ml-2 inline-flex h-8 min-w-8 items-center justify-center rounded-full border-2 border-white bg-[#D5D6DB] px-1 text-[11px] font-bold text-[#6A6D78]">
                +1
              </span>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between text-[14px] font-bold">
            <span className="text-[#9DCD6F]">{proposal.approveCount}명 찬성</span>
            <span className="text-[#B0B3BD]">{proposal.pendingCount}명 대기 중</span>
          </div>

          <div className="mt-3 h-[10px] overflow-hidden rounded-full bg-[#E6E7EB]">
            <div
              className="h-full rounded-full bg-[#A8D77D]"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="mt-7 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => navigate("/group-account/vote-success")}
              className="flex h-[84px] flex-col items-center justify-center gap-2 rounded-[16px] bg-[#A8D77D] text-[#111111] shadow-[0_10px_18px_rgba(168,215,125,0.32)] transition-transform active:scale-[0.98]"
            >
              <img src={approveIcon} alt="" className="h-7 w-7" />
              <span className="text-[16px] font-extrabold">찬성</span>
            </button>

            <button
              type="button"
              onClick={() => navigate("/group-account/vote-fail")}
              className="flex h-[84px] flex-col items-center justify-center gap-2 rounded-[16px] border border-[#DFE0E5] bg-[#E8E8EB] text-[#111111] transition-transform active:scale-[0.98]"
            >
              <img src={rejectIcon} alt="" className="h-7 w-7" />
              <span className="text-[16px] font-extrabold">반대</span>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};

export default GroupAccountVoteProgressPage;
