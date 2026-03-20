import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  formatKRW,
  getProposalStatusLabel,
} from "@/pages/group-account/shared/groupAccountUtils";
import type { GroupVoteDetailResponse } from "@/shared/api/group_account";
import {
  confirmGroupInvestVote,
  getGroupVoteDetail,
} from "@/shared/api/group_account";
import { getMyProfile } from "@/shared/api/profile";
import confirmIcon from "@/shared/assets/icons/confirm.svg";
import { Button } from "@/shared/ui/button/Button";

function parseVoteId(value: string | null) {
  if (!value) {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

const GroupAccountConfirmInvestPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [userKey, setUserKey] = useState<string | null>(null);
  const [voteDetail, setVoteDetail] = useState<GroupVoteDetailResponse | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const voteId = parseVoteId(searchParams.get("voteId"));

  useEffect(() => {
    let isMounted = true;

    const loadDetail = async () => {
      if (!voteId) {
        setErrorMessage("투표 정보를 확인할 수 없습니다.");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setErrorMessage("");

        const [profileResponse, detailResponse] = await Promise.all([
          getMyProfile(),
          getGroupVoteDetail(voteId),
        ]);

        if (!isMounted) {
          return;
        }

        setUserKey(profileResponse.data.userKey ?? null);
        setVoteDetail(detailResponse);
      } catch (error) {
        if (!isMounted) {
          return;
        }

        console.error(error);
        setErrorMessage("최종 확정 정보를 불러오지 못했습니다.");
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void loadDetail();

    return () => {
      isMounted = false;
    };
  }, [voteId]);

  const handleConfirm = async (confirmed: boolean) => {
    if (!voteId || !userKey) {
      setErrorMessage("사용자 정보를 확인할 수 없습니다.");
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage("");

      await confirmGroupInvestVote(voteId, {
        userKey,
        confirmed,
      });

      navigate(confirmed ? "/portfolio/group" : "/group-account");
    } catch (error) {
      console.error(error);
      setErrorMessage(
        confirmed ? "최종 확정에 실패했습니다." : "최종 확정을 취소하지 못했습니다.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="h-[calc(100dvh-56px)] overflow-hidden bg-white">
      <main className="mx-auto flex h-full w-full max-w-[420px] flex-col px-4 pb-[calc(20px+env(safe-area-inset-bottom))] pt-4">
        {errorMessage ? (
          <div className="rounded-[20px] border border-[#F2D4D4] bg-[#FFF7F7] px-4 py-3 text-[13px] font-medium text-[#C15D5D]">
            {errorMessage}
          </div>
        ) : null}

        <section className="flex flex-col items-center pb-2 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#EFEEF8]">
            <img
              src={confirmIcon}
              alt=""
              aria-hidden="true"
              className="h-9 w-9 object-contain"
            />
          </div>

          <h1 className="text-[26px] font-medium tracking-[-0.04em] text-[#20253A]">
            최종 매수 확정
          </h1>
          <h1 className="text-[26px] font-medium tracking-[-0.04em] text-[#20253A]">
            진행 화면입니다
          </h1>
        </section>

        {isLoading || !voteDetail ? (
          <section className="mt-8 rounded-[24px] border border-[#EEF0F4] bg-white px-5 py-6 text-center text-[14px] font-medium text-[#8B90A0] shadow-[0_10px_30px_rgba(125,123,239,0.10)]">
            최종 확정 대상을 불러오는 중입니다.
          </section>
        ) : (
          <>
            <section className="relative mt-2 overflow-hidden rounded-[28px] border border-[#EEF0F4] bg-[linear-gradient(135deg,#FFFFFF_0%,#FFFFFF_58%,#F7F5FF_82%,#EEF2FF_100%)] p-4 shadow-[0_10px_30px_rgba(125,123,239,0.10)]">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(92%_100%_at_100%_0%,rgba(157,147,245,0.18)_0%,rgba(193,202,255,0.10)_28%,rgba(255,255,255,0)_62%)]" />
              <div className="relative z-10 flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary text-[15px] font-semibold text-white">
                  {voteDetail.stockCode}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-normal uppercase tracking-[0.18em] text-primary">
                    Group Invest
                  </p>
                  <p className="mt-1 truncate text-[18px] font-normal tracking-[-0.03em] text-[#20253A]">
                    {voteDetail.stockName}
                  </p>
                  <p className="mt-1 text-[14px] font-normal text-[#8B90A0]">
                    {getProposalStatusLabel(voteDetail.status)}
                  </p>
                </div>
              </div>
            </section>

            <section className="px-2 pb-1 pt-20 text-center">
              <p className="text-[14px] font-normal leading-[1.5] tracking-[-0.03em] text-[#20253A]">
                {voteDetail.stockName} 종목에 대해
              </p>
              <h2 className="mt-2 text-[20px] font-semibold leading-[1.25] tracking-[-0.03em] text-primary">
                ₩{formatKRW(voteDetail.amount)}
              </h2>
              <p className="mt-3 text-[14px] font-normal leading-[1.5] tracking-[-0.03em] text-[#20253A]">
                위 금액으로 모임 예수금을 차감하고 최종 매수를 확정하시겠습니까?
              </p>
            </section>

            <section className="mt-4 rounded-[22px] border border-[#F4E3B6] bg-[#FFF8E9] px-4 py-3">
              <div className="flex gap-3">
                <span className="material-symbols-outlined shrink-0 text-[20px] text-[#D39A1B]">
                  info
                </span>
                <p className="text-[13px] font-normal leading-5 text-[#946F14]">
                  최종 확정은 모임 방장만 진행할 수 있으며, 확정 후에는 예수금이
                  즉시 차감됩니다.
                </p>
              </div>
            </section>

            <div className="mt-6 flex flex-col gap-2.5">
              <Button
                type="button"
                width="full"
                onClick={() => void handleConfirm(true)}
                disabled={isSubmitting}
                className="h-12 rounded-[18px] text-[17px] font-normal shadow-[0_12px_24px_rgba(125,123,239,0.22)]"
              >
                {isSubmitting ? "처리 중..." : "매수 진행하기"}
              </Button>

              <Button
                type="button"
                variant="ghost"
                width="full"
                onClick={() => void handleConfirm(false)}
                disabled={isSubmitting}
                className="h-12 rounded-[18px] !bg-[#ECEAF3] text-[17px] font-normal !text-[#8A84F0] active:!bg-[#E3E0EC]"
              >
                취소하기
              </Button>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default GroupAccountConfirmInvestPage;
