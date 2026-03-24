import { useEffect, useRef, useState } from "react";
import type { TradeMode } from "@/entities/stock/model/orderbook.mock";
import type { TradeAiReportInsightSection, TradeAiReportResponse } from "@/shared/api/ai-report";
import XIcon from "@/shared/assets/icons/X.svg";
import TabIcon from "@/shared/assets/icons/tab.svg";

interface AiTradeDecisionModalProps {
  mode: TradeMode;
  report: TradeAiReportResponse | null;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  submitting?: boolean;
  confirmDisabled?: boolean;
}

const buildFallbackSections = (): TradeAiReportInsightSection[] => [
  {
    title: "최근 수급 흐름",
    description: "리포트를 불러오는 중입니다.",
  },
  {
    title: "리스크 점검",
    description: "주문 관련 리스크를 정리하고 있습니다.",
  },
  {
    title: "AI 한줄 의견",
    description: "주문 조건을 기준으로 핵심 의견을 생성하고 있습니다.",
  },
];

export default function AiTradeDecisionModal({
  mode,
  report,
  loading = false,
  error = null,
  onRetry,
  onClose,
  onConfirm,
  submitting = false,
  confirmDisabled = false,
}: AiTradeDecisionModalProps) {
  const isBuy = mode === "buy";
  const sheetHeightVh = 84;
  const startY = useRef(0);
  const startOffset = useRef(0);
  const [sheetOffset, setSheetOffset] = useState(0);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    startY.current = e.clientY;
    startOffset.current = sheetOffset;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragging) return;

    const delta = e.clientY - startY.current;
    const maxOffset = window.innerHeight;
    const nextOffset = Math.max(
      0,
      Math.min(maxOffset, startOffset.current + delta),
    );

    if (nextOffset >= window.innerHeight * (sheetHeightVh / 100)) {
      onClose();
      return;
    }

    setSheetOffset(nextOffset);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragging) return;

    setDragging(false);
    e.currentTarget.releasePointerCapture(e.pointerId);

    if (sheetOffset >= window.innerHeight * (sheetHeightVh / 100)) {
      onClose();
      return;
    }

    setSheetOffset(0);
  };

  const sectionCards = report
    ? [report.flowCheck, report.riskCheck, report.aiOpinion]
    : buildFallbackSections();

  const title = report?.reportTitle ?? "AI 투자 도우미";
  const subtitle =
    report?.reportSubtitle ?? "주문 전 핵심 포인트를 한 번 더 확인해보세요.";
  const orderDecision = report?.orderDecision ?? {
    title: "현재 주문 판단",
    badgeLabel: isBuy ? "매수 검토" : "매도 검토",
    description: loading
      ? "현재 주문 조건을 기준으로 리포트를 불러오는 중입니다."
      : "실제 주문 전 예상 체결가와 주문 가능 여부를 확인한 뒤 진행하세요.",
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center">
      <div onClick={onClose} className="absolute inset-0 bg-black/55" />

      <div
        style={{ transform: `translateY(${sheetOffset}px)` }}
        className={`relative h-[84vh] max-h-[84vh] w-full max-w-[360px] overflow-y-auto rounded-t-[28px] bg-[#f4f5f8] px-3 pb-0 pt-0 ${dragging ? "" : "transition-transform duration-200"}`}
      >
        <div className="sticky top-0 z-20 -mx-3 mb-2 flex justify-center bg-[#f4f5f8] px-3 pb-2 pt-3">
          <button
            type="button"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="touch-none"
          >
            <img src={TabIcon} alt="drag tab" className="h-3 w-12" />
          </button>
        </div>

        <div className="mb-3 flex items-center justify-between px-1">
          <div>
            <p className="text-[23px] font-semibold text-gray-900">{title}</p>
            <p className="mt-1 text-[13px] text-[#76819a]">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-[#e8ebf0]"
          >
            <img src={XIcon} alt="close" className="h-4 w-4" />
          </button>
        </div>

        <section className="mb-4 rounded-[28px] bg-white px-4 py-5 shadow-[0_8px_20px_rgba(43,51,71,0.06)]">
          <div className="mb-4 rounded-[20px] bg-[#f7f8fb] px-4 py-4">
            <div className="flex items-center justify-between">
              <span className="text-[15px] font-semibold text-[#1e2433]">
                {orderDecision.title}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-[13px] font-semibold ${
                  isBuy
                    ? "bg-[#fde8e7] text-[#d6524a]"
                    : "bg-[#e8ebff] text-[#3f35e5]"
                }`}
              >
                {orderDecision.badgeLabel}
              </span>
            </div>
            <p className="mt-3 text-[14px] leading-snug text-[#5b6282]">
              {orderDecision.description}
            </p>
          </div>

          <div className="space-y-3">
            {error ? (
              <article className="rounded-[24px] border border-[#f2d5d1] bg-[#fff7f6] px-4 py-4">
                <div className="mb-2 text-[14px] font-semibold text-[#a5443d]">
                  리포트를 불러오지 못했습니다
                </div>
                <p className="text-[13px] leading-snug text-[#7a403a]">
                  {error}
                </p>
                {onRetry ? (
                  <button
                    type="button"
                    onClick={onRetry}
                    className="mt-3 rounded-full border border-[#e2b3ae] px-3 py-1.5 text-[12px] font-semibold text-[#a5443d]"
                  >
                    다시 불러오기
                  </button>
                ) : null}
              </article>
            ) : (
              sectionCards.map((item) => (
                <article
                  key={item.title}
                  className="rounded-[24px] border border-[#e6e8f0] bg-[#fbfcff] px-4 py-4"
                >
                  <div className="mb-2 text-[14px] font-semibold text-[#2f3850]">
                    {item.title}
                  </div>
                  <p className="text-[13px] leading-snug text-[#293149]">
                    {item.description}
                  </p>
                </article>
              ))
            )}
          </div>
        </section>

        <div className="sticky bottom-0 z-30 -mx-3 mt-2 bg-transparent px-3 pb-[calc(env(safe-area-inset-bottom,0px)+8px)] pt-2 shadow-[0_-8px_16px_rgba(22,28,45,0.06)]">
          <button
            type="button"
            onClick={onClose}
            className="mb-3 flex h-14 w-full items-center justify-center rounded-full border border-secondary bg-white text-[17px] font-semibold text-secondary"
          >
            다시 검토하기
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={submitting || confirmDisabled}
            className={`h-14 w-full rounded-full text-[18px] font-bold text-white disabled:opacity-50 ${
              isBuy ? "bg-red-500" : "bg-blue-500"
            }`}
          >
            {submitting
              ? "주문 처리 중..."
              : isBuy
                ? "매수하기"
                : "매도하기"}
          </button>
        </div>
      </div>
    </div>
  );
}
