import { Link, useNavigate } from "react-router-dom";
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
    title: "매수 대기 중",
    subtitle: "모든 멤버가 투표에 찬성했어요.",
    approvals: 4,
    rejections: 0,
    actionLabel: "투자하러 가기",
    actionTo: "/group-account/confirm-invest",
    imageSrc: "/images/Logo-success.png",
    accentClassName: "text-secondary",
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
    accentClassName: "text-red",
  },
};

export function GroupAccountVoteResultView({
  tone,
}: GroupAccountVoteResultViewProps) {
  const navigate = useNavigate();
  const resultState = resultStateMap[tone];
  const isFail = tone === "fail";

  const approveIconContainerClass = isFail ? "bg-gray-200" : "bg-secondary/20";
  const approveIconColorClass = isFail ? "text-gray-500" : "text-secondary";
  const rejectIconContainerClass = isFail ? "bg-red/20" : "bg-gray-200";
  const rejectIconColorClass = isFail ? "text-red" : "text-gray-500";
  const approveTextClass = isFail ? "text-[#6F727B]" : "text-[#202126]";
  const rejectTextClass = isFail ? "text-[#202126]" : "text-[#6F727B]";

  return (
    <div className="min-h-screen bg-white">
      <div className=" px-4 pb-4 pt-4">
        <button
          type="button"
          onClick={() => navigate("/group-account")}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EEEEF0] text-[#262626]"
          aria-label="닫기"
        >
          <span
            className="h-[15px] w-[15px] bg-current"
            style={getIconStyle("/icons/header/X.svg")}
          />
        </button>
      </div>

      <main className="mx-auto w-full max-w-[480px] px-4 pb-12 pt-14">
        <section className="flex flex-col items-center text-center">
          <img
            src={resultState.imageSrc}
            alt=""
            className="mb-7 h-[120px] w-[120px] object-contain drop-shadow-[0_6px_8px_rgba(0,0,0,0.08)]"
          />
          <h1 className="text-[26px] font-semibold leading-[1.28] tracking-[-0.03em] text-[#1F1F22]">
            투표 종료!
          </h1>
          <p
            className={`mt-1 text-[26px] font-extrabold leading-[1.28] tracking-[-0.03em] ${resultState.accentClassName}`}
          >
            {resultState.title}
          </p>
          <p className="mt-3 text-[15px] font-normal text-[#787B84]">
            {resultState.subtitle}
          </p>
        </section>

        <section className="mt-20 rounded-[22px] bg-gray-100 px-6 py-7">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
            <div className="flex items-center justify-center gap-3">
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-full ${approveIconContainerClass}`}
              >
                <svg
                  aria-hidden="true"
                  className={approveIconColorClass}
                  width="15"
                  height="12"
                  viewBox="0 0 15 12"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M5.41667 11.375L0 5.95833L1.875 4.08333L5.41667 7.625L13.0417 0L14.9167 1.875L5.41667 11.375Z"
                    fill="currentColor"
                  />
                </svg>
              </div>
              <p
                className={`text-[20px] font-semibold tracking-[-0.02em] ${approveTextClass}`}
              >
                찬성 {resultState.approvals}
              </p>
            </div>

            <div className="h-9 w-px bg-gray-300" />

            <div className="flex items-center justify-center gap-3">
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-full ${rejectIconContainerClass}`}
              >
                <svg
                  aria-hidden="true"
                  className={rejectIconColorClass}
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M1.16667 11.6667L0 10.5L4.66667 5.83333L0 1.16667L1.16667 0L5.83333 4.66667L10.5 0L11.6667 1.16667L7 5.83333L11.6667 10.5L10.5 11.6667L5.83333 7L1.16667 11.6667Z"
                    fill="currentColor"
                  />
                </svg>
              </div>
              <p
                className={`text-[20px] font-semibold tracking-[-0.02em] ${rejectTextClass}`}
              >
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
              <span className="text-[18px] font-semibold tracking-[-0.02em] text-primary">
                {formatKRW(groupAccountVoteProposal.amountKRW)}원
              </span>
            </div>
          </div>
        </section>

        <Link
          to={resultState.actionTo}
          className="mt-8 flex h-[70px] w-full items-center justify-center gap-3 rounded-[18px] bg-primary text-[18px] font-medium text-white shadow-[0_12px_28px_rgba(123,120,223,0.28)] transition-transform active:scale-[0.98]"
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
