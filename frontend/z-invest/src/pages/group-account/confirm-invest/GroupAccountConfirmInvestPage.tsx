import { useNavigate } from "react-router-dom";
import { groupAccountVoteProposal } from "@/pages/group-account/shared/groupAccountVoteMock";
import confirmIcon from "@/shared/assets/icons/confirm.svg";
import { Button } from "@/shared/ui/button/Button";

function formatKRW(value: number) {
  return new Intl.NumberFormat("ko-KR").format(Math.round(value));
}

const GroupAccountConfirmInvestPage = () => {
  const navigate = useNavigate();
  const estimatedSharePrice = Math.round(
    groupAccountVoteProposal.amountKRW / groupAccountVoteProposal.shares,
  );

  return (
    <div className="h-[calc(100dvh-56px)] overflow-hidden bg-white">
      <main className="mx-auto flex h-full w-full max-w-[420px] flex-col px-4 pb-[calc(20px+env(safe-area-inset-bottom))] pt-4">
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
            모든 멤버가
          </h1>
          <h1 className="text-[26px] font-medium tracking-[-0.04em] text-[#20253A]">
            찬성했어요!
          </h1>
        </section>

        <section className="relative mt-2 overflow-hidden rounded-[28px] border border-[#EEF0F4] bg-[linear-gradient(135deg,#FFFFFF_0%,#FFFFFF_58%,#F7F5FF_82%,#EEF2FF_100%)] p-4 shadow-[0_10px_30px_rgba(125,123,239,0.10)]">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(92%_100%_at_100%_0%,rgba(157,147,245,0.18)_0%,rgba(193,202,255,0.10)_28%,rgba(255,255,255,0)_62%)]" />
          <div className="relative z-10 flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary text-[17px] font-normal text-white">
              {groupAccountVoteProposal.symbol}
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-normal uppercase tracking-[0.18em] text-primary">
                국내 주식
              </p>
              <p className="mt-1 truncate text-[18px] font-normal tracking-[-0.03em] text-[#20253A]">
                {groupAccountVoteProposal.stockName} ({groupAccountVoteProposal.symbol})
              </p>
              <p className="mt-1 text-[14px] font-normal text-[#8B90A0]">
                현재 가격: ₩{formatKRW(estimatedSharePrice)}
              </p>
            </div>
          </div>
        </section>

        <section className="px-2 pb-1 pt-28 text-center">
          <p className="text-[14px] font-normal leading-[1.25] tracking-[-0.03em] text-[#20253A]">
            {groupAccountVoteProposal.shares}주 예상 가격:{" "}
            {formatKRW(groupAccountVoteProposal.amountKRW)}원
          </p>
          <h2 className="mt-2 text-[14px] font-normal leading-[1.25] tracking-[-0.03em] text-[#20253A]">
            지금 바로 매수를 진행할까요?
          </h2>
        </section>

        <section className="mt-4 rounded-[22px] border border-[#F4E3B6] bg-[#FFF8E9] px-4 py-1.5">
          <div className="flex gap-3">
            <span className="material-symbols-outlined shrink-0 text-[20px] text-[#D39A1B]">
              info
            </span>
            <p className="text-[13px] font-normal leading-5 text-[#946F14]">
              매수 시점의 시장가에 따라 최종 체결 금액이 달라질 수 있습니다.
            </p>
          </div>
        </section>

        <div className="h-4" />

        <section className="mt-4 flex flex-col gap-2.5">
          <Button
            type="button"
            width="full"
            onClick={() => navigate("/portfolio/group")}
            className="h-12 rounded-[18px] text-[17px] font-normal shadow-[0_12px_24px_rgba(125,123,239,0.22)]"
          >
            매수 진행하기
          </Button>

          <Button
            type="button"
            variant="ghost"
            width="full"
            onClick={() => navigate("/group-account")}
            className="h-12 rounded-[18px] !bg-[#ECEAF3] text-[17px] font-normal !text-[#8A84F0] active:!bg-[#E3E0EC]"
          >
            취소하기
          </Button>
        </section>
      </main>
    </div>
  );
};

export default GroupAccountConfirmInvestPage;
