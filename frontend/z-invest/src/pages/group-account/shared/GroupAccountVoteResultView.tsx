import { Link, useNavigate } from "react-router-dom";
import approveIcon from "@/shared/assets/icons/approve2.svg";
import rejectIcon from "@/shared/assets/icons/reject2.svg";
import refreshIcon from "@/shared/assets/icons/refresh.svg";
import { groupAccountVoteProposal } from "@/pages/group-account/shared/groupAccountVoteMock";
import { getIconStyle } from "@/widgets/header/getIconStyle";

type VoteResultTone = "success" | "fail";

interface VoteResultState {
  title: string;
  subtitle: string;
  approvals: number;
  rejections: number;
  actionLabel: string;
  actionTo: string;
  actionIconSrc?: string;
  imageSrc: string;
  accentClassName: string;
}

interface GroupAccountVoteResultViewProps {
  tone: VoteResultTone;
}

function formatKRW(value: number) {
  return new Intl.NumberFormat("ko-KR").format(Math.round(value));
}

const resultStateMap: Record<VoteResultTone, VoteResultState> = {
  success: {
    title: "매수 진행 중",
    subtitle: "모든 멤버가 투표에 찬성했어요.",
    approvals: 4,
    rejections: 0,
    actionLabel: "투자하러가기",
    actionTo: "/group-account/confirm-invest",
    imageSrc: "/images/Logo-success.png",
    accentClassName: "text-[#A7D979]",
  },
  fail: {
    title: "매수 실패",
    subtitle: "모든 멤버가 찬성해야 매수가 진행돼요.",
    approvals: 3,
    rejections: 1,
    actionLabel: "다른 제안 하러가기",
    actionTo: "/group-account/vote",
    actionIconSrc: refreshIcon,
    imageSrc: "/images/Logo-fail.png",
    accentClassName: "text-[#E16A5D]",
  },
};

export function GroupAccountVoteResultView({
  tone,
}: GroupAccountVoteResultViewProps) {
  const navigate = useNavigate();
  const resultState = resultStateMap[tone];

  return (
    <div className="min-h-screen bg-white">
      <div className="border-b border-[#E8E8EC] px-4 pb-4 pt-4">
        <button
          type="button"
          onClick={() => navigate("/group-account")}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EEEEF0] text-[#262626]"
          aria-label="닫기"
        >
          <span
            className="h-[18px] w-[18px] bg-current"
            style={getIconStyle("/icons/header/X.svg")}
          />
        </button>
      </div>

      <main className="mx-auto w-full max-w-[480px] px-4 pb-12 pt-14">
        <section className="flex flex-col items-center text-center">
          <img
            src={resultState.imageSrc}
            alt=""
            className="mb-7 h-[180px] w-[180px] object-contain drop-shadow-[0_6px_8px_rgba(0,0,0,0.08)]"
          />
          <h1 className="text-[26px] font-semibold leading-[1.28] tracking-[-0.03em] text-[#1F1F22]">
            투표 종료!
          </h1>
          <p
            className={`mt-1 text-[26px] font-semibold leading-[1.28] tracking-[-0.03em] ${resultState.accentClassName}`}
          >
            {resultState.title}
          </p>
          <p className="mt-3 text-[15px] font-normal text-[#787B84]">
            {resultState.subtitle}
          </p>
        </section>

        <section className="mt-20 rounded-[22px] bg-[#EFEFF0] px-6 py-7">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
            <div className="flex items-center justify-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#DFEBCF]">
                <img src={approveIcon} alt="" className="h-[18px] w-[18px]" />
              </div>
              <p className="text-[22px] font-semibold tracking-[-0.02em] text-[#202126]">
                찬성 {resultState.approvals}
              </p>
            </div>

            <div className="h-9 w-px bg-[#DDDEE2]" />

            <div className="flex items-center justify-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#DDDDE2]">
                <img src={rejectIcon} alt="" className="h-[18px] w-[18px]" />
              </div>
              <p className="text-[22px] font-semibold tracking-[-0.02em] text-[#6F727B]">
                반대 {resultState.rejections}
              </p>
            </div>
          </div>
        </section>

        <section className="mt-8 rounded-[22px] border border-[#E7E8EC] bg-white px-7 py-7">
          <h2 className="mb-6 text-[14px] font-medium text-[#8A8F9B]">
            주문 요약
          </h2>

          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <span className="text-[18px] font-medium tracking-[-0.02em] text-[#26272D]">
                {groupAccountVoteProposal.stockName} 주식
              </span>
              <span className="text-[18px] font-semibold tracking-[-0.02em] text-[#26272D]">
                {groupAccountVoteProposal.shares}주
              </span>
            </div>

            <div className="h-px bg-[#ECEDEF]" />

            <div className="flex items-center justify-between">
              <span className="text-[18px] font-medium tracking-[-0.02em] text-[#26272D]">
                총 투자 금액
              </span>
              <span className="text-[18px] font-semibold tracking-[-0.02em] text-[#7C7AE8]">
                {formatKRW(groupAccountVoteProposal.amountKRW)}원
              </span>
            </div>
          </div>
        </section>

        <Link
          to={resultState.actionTo}
          className="mt-8 flex h-[70px] w-full items-center justify-center gap-3 rounded-[18px] bg-[#7B78DF] text-[18px] font-medium text-white shadow-[0_12px_28px_rgba(123,120,223,0.28)] transition-transform active:scale-[0.98]"
        >
          {resultState.actionLabel}
          {resultState.actionIconSrc ? (
            <img
              src={resultState.actionIconSrc}
              alt=""
              aria-hidden="true"
              className="h-[18px] w-[18px]"
            />
          ) : (
            <span aria-hidden="true" className="text-[24px] leading-none">
              →
            </span>
          )}
        </Link>
      </main>
    </div>
  );
}
