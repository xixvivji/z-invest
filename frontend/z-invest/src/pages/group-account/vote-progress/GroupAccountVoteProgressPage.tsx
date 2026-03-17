import { useNavigate } from "react-router-dom";
import approveIcon from "@/shared/assets/icons/approve.svg";
import rejectIcon from "@/shared/assets/icons/reject.svg";
import {
  groupAccountVoteAvatars,
  groupAccountVoteProposal,
} from "@/pages/group-account/shared/groupAccountVoteMock";
import { Header } from "@/widgets/header/Header";

const GroupAccountVoteProgressPage = () => {
  const navigate = useNavigate();
  const totalCount =
    groupAccountVoteProposal.approveCount +
    groupAccountVoteProposal.pendingCount;
  const progress =
    totalCount === 0
      ? 0
      : (groupAccountVoteProposal.approveCount / totalCount) * 100;

  return (
    <div className="bg-white">
      <Header
        title="투표 진행"
        backgroundClass="bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/65"
      />

      <main className="mx-auto flex w-full max-w-[420px] flex-col gap-4 px-4 pb-4 pt-[84px]">
        <section className="px-1">
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-[18px] bg-[#F3D9CE]">
              <img
                src={groupAccountVoteAvatars[1]}
                alt={groupAccountVoteProposal.proposer}
                className="h-12 w-12 rounded-[14px] object-cover"
              />
            </div>

            <div>
              <p className="text-[15px] font-bold text-[#70707D]">
                {groupAccountVoteProposal.proposer}님의 제안
              </p>
              <p className="mt-1 text-[14px] font-medium text-[#B0B0B8]">
                {groupAccountVoteProposal.submittedAt}
              </p>
            </div>
          </div>

          <h1 className="mt-4 text-[24px] font-extrabold tracking-[-0.04em] text-[#2C2C31]">
            {groupAccountVoteProposal.stockName} 주식{" "}
            {groupAccountVoteProposal.shares}주 매수
          </h1>
        </section>

        <section className="rounded-[20px] bg-[#F3F3F4] px-4 py-5">
          <p className="text-[14px] font-semibold leading-8 text-[#4F5057]">
            {groupAccountVoteProposal.reason}
          </p>
        </section>

        <section className="rounded-[20px] bg-[#F3F3F4] px-4 py-5">
          <p className="text-[16px] font-extrabold text-primary">
            ✦ AI 리스크 분석
          </p>

          <ul className="mt-3 space-y-1 text-[14px] font-semibold leading-7 text-[#64656D]">
            {groupAccountVoteProposal.aiRiskItems.map((item) => (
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
              {groupAccountVoteAvatars.slice(0, 2).map((avatar, index) => (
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
            <span className="text-[#9DCD6F]">
              {groupAccountVoteProposal.approveCount}명 찬성
            </span>
            <span className="text-[#B0B3BD]">
              {groupAccountVoteProposal.pendingCount}명 대기 중
            </span>
          </div>

          <div className="mt-3 h-[10px] overflow-hidden rounded-full bg-[#E6E7EB]">
            <div
              className="h-full rounded-full bg-secondary"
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
