import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  formatKRW,
  getProposalStatusLabel,
} from "@/pages/group-account/shared/groupAccountUtils";
import type { GroupVoteDetailResponse } from "@/shared/api/group_account";
import { getGroupVoteDetail } from "@/shared/api/group_account";
import refreshIcon from "@/shared/assets/icons/refresh.svg";
import { getIconStyle } from "@/widgets/header/getIconStyle";

type VoteResultTone = "success" | "fail";

interface VoteResultState {
  title: string;
  subtitle: string;
  actionLabel: string;
  accentClassName: string;
}

const resultStateMap: Record<VoteResultTone, VoteResultState> = {
  success: {
    title: "매수 확정 대기 중",
    subtitle: "모든 멤버가 찬성했습니다. 방장이 최종 매수를 확정할 수 있습니다.",
    actionLabel: "최종 확정하러 가기",
    accentClassName: "text-secondary",
  },
  fail: {
    title: "투표가 종료됐어요",
    subtitle: "한 명 이상 반대해 이번 투자 제안은 거절되었습니다.",
    actionLabel: "다시 제안하기",
    accentClassName: "text-red",
  },
};

function parseVoteId(value: string | null) {
  if (!value) {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function GroupAccountVoteResultView({
  tone,
}: {
  tone: VoteResultTone;
}) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [voteDetail, setVoteDetail] = useState<GroupVoteDetailResponse | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const voteId = parseVoteId(searchParams.get("voteId"));
  const resultState = resultStateMap[tone];
  const isFail = tone === "fail";

  useEffect(() => {
    let isMounted = true;

    const loadVoteDetail = async () => {
      if (!voteId) {
        setErrorMessage("투표 정보를 확인할 수 없습니다.");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setErrorMessage("");

        const detail = await getGroupVoteDetail(voteId);
        if (isMounted) {
          setVoteDetail(detail);
        }
      } catch (error) {
        if (!isMounted) {
          return;
        }

        console.error(error);
        setErrorMessage("결과 정보를 불러오지 못했습니다.");
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void loadVoteDetail();

    return () => {
      isMounted = false;
    };
  }, [voteId]);

  const handleAction = () => {
    if (!voteDetail) {
      navigate("/group-account");
      return;
    }

    if (tone === "success") {
      navigate(`/group-account/confirm-invest?voteId=${voteDetail.voteId}`);
      return;
    }

    navigate(`/group-account/vote?groupId=${voteDetail.groupId}`);
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="px-4 pb-4 pt-4">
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
        {errorMessage ? (
          <div className="rounded-[20px] border border-[#F2D4D4] bg-[#FFF7F7] px-4 py-3 text-[13px] font-medium text-[#C15D5D]">
            {errorMessage}
          </div>
        ) : null}

        <section className="flex flex-col items-center text-center">
          <img
            src={isFail ? "/images/Logo-fail.png" : "/images/Logo-success.png"}
            alt=""
            className="mb-7 h-[120px] w-[120px] object-contain drop-shadow-[0_6px_8px_rgba(0,0,0,0.08)]"
          />
          <h1 className="text-[26px] font-semibold leading-[1.28] tracking-[-0.03em] text-[#1F1F22]">
            투표 종료
          </h1>
          <p
            className={`mt-1 text-[26px] font-extrabold leading-[1.28] tracking-[-0.03em] ${resultState.accentClassName}`}
          >
            {resultState.title}
          </p>
          <p className="mt-3 max-w-[320px] text-[15px] font-normal text-[#787B84]">
            {resultState.subtitle}
          </p>
        </section>

        {isLoading || !voteDetail ? (
          <section className="mt-12 rounded-[22px] bg-gray-100 px-6 py-7 text-center text-[14px] font-medium text-[#8B90A0]">
            결과 정보를 불러오는 중입니다.
          </section>
        ) : (
          <>
            <section className="mt-20 rounded-[22px] bg-gray-100 px-6 py-7">
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                <div className="flex items-center justify-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary/20">
                    <svg
                      aria-hidden="true"
                      className="text-secondary"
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
                  <p className="text-[20px] font-semibold tracking-[-0.02em] text-[#202126]">
                    찬성 {voteDetail.agreedCount}
                  </p>
                </div>

                <div className="h-9 w-px bg-gray-300" />

                <div className="flex items-center justify-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-red/20">
                    <svg
                      aria-hidden="true"
                      className="text-red"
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
                  <p className="text-[20px] font-semibold tracking-[-0.02em] text-[#202126]">
                    반대 {voteDetail.rejectedCount}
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
                    {voteDetail.stockName}
                  </span>
                  <span className="rounded-full bg-[#F4F5F8] px-3 py-1 text-[12px] font-semibold text-[#6A7083]">
                    {getProposalStatusLabel(voteDetail.status)}
                  </span>
                </div>

                <div className="h-px bg-[#ECEDEF]" />

                <div className="flex items-center justify-between">
                  <span className="text-[18px] font-medium tracking-[-0.02em] text-[#26272D]">
                    총 제안 금액
                  </span>
                  <span className="text-[18px] font-semibold tracking-[-0.02em] text-primary">
                    ₩{formatKRW(voteDetail.amount)}
                  </span>
                </div>
              </div>
            </section>
          </>
        )}

        <button
          type="button"
          onClick={handleAction}
          className="mt-8 flex h-[70px] w-full items-center justify-center gap-3 rounded-[18px] bg-primary text-[18px] font-medium text-white shadow-[0_12px_28px_rgba(123,120,223,0.28)] transition-transform active:scale-[0.98]"
        >
          {resultState.actionLabel}
          {tone === "fail" ? (
            <img
              src={refreshIcon}
              alt=""
              aria-hidden="true"
              className="h-[18px] w-[18px]"
            />
          ) : (
            <span aria-hidden="true" className="text-[24px] leading-none">
              →
            </span>
          )}
        </button>
      </main>
    </div>
  );
}
