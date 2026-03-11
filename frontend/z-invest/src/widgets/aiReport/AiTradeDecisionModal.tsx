import { useEffect, useRef, useState } from "react";
import type { TradeMode } from "@/entities/stock/model/orderbook.mock";
import WarningIcon from "@/shared/assets/icons/warning.svg";
import HeartbeatIcon from "@/shared/assets/icons/heartbeat.svg";
import NewsIconRaw from "@/shared/assets/icons/news.svg?raw";
import UpIconRaw from "@/shared/assets/icons/up.svg?raw";
import BankIconRaw from "@/shared/assets/icons/bank.svg?raw";
import StarIcon from "@/shared/assets/icons/star.svg";
import RobotIconRaw from "@/shared/assets/icons/robot.svg?raw";
import StopIconRaw from "@/shared/assets/icons/stop.svg?raw";
import XIcon from "@/shared/assets/icons/X.svg";
import TabIcon from "@/shared/assets/icons/tab.svg";

interface AiTradeDecisionModalProps {
  mode: TradeMode;
  onClose: () => void;
}

type MaskIconProps = {
  svg: string;
  className?: string;
  alt?: string;
};

function toCurrentColorSvg(svg: string) {
  return svg.replace(/fill="[^"]*"/g, 'fill="currentColor"');
}

function MaskIcon({ svg, className = "", alt = "icon" }: MaskIconProps) {
  return (
    <span
      role="img"
      aria-label={alt}
      className={`inline-flex [&_svg]:h-full [&_svg]:w-full ${className}`}
      dangerouslySetInnerHTML={{ __html: toCurrentColorSvg(svg) }}
    />
  );
}

const newsItems = [
  {
    title: "시장 변동성",
    desc: "기술주 중심의 변동성이 급격히 증가했습니다. 단기 투자에 각별한 주의가 필요합니다.",
    time: "10분 전",
    icon: UpIconRaw,
  },
  {
    title: "금리 이슈",
    desc: "연준의 추가 금리 인상 가능성이 제기되며 전체 시장의 하락세가 예상됩니다.",
    time: "1시간 전",
    icon: BankIconRaw,
  },
  {
    title: "환율 불확실성",
    desc: "원/달러 환율 급등 구간에서 외국인 수급 변동이 커질 수 있습니다.",
    time: "2시간 전",
    icon: NewsIconRaw,
  },
];

export default function AiTradeDecisionModal({
  mode,
  onClose,
}: AiTradeDecisionModalProps) {
  const isBuy = mode === "buy";
  const SHEET_HEIGHT_VH = 84;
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

    if (nextOffset >= window.innerHeight * (SHEET_HEIGHT_VH / 100)) {
      onClose();
      return;
    }

    setSheetOffset(nextOffset);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragging) return;

    setDragging(false);
    e.currentTarget.releasePointerCapture(e.pointerId);

    if (sheetOffset >= window.innerHeight * (SHEET_HEIGHT_VH / 100)) {
      onClose();
      return;
    }

    setSheetOffset(0);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center">
      <div onClick={onClose} className="absolute inset-0 bg-black/55" />

      <div
        style={{ transform: `translateY(${sheetOffset}px)` }}
        className={`relative h-[84vh] max-h-[84vh] w-full max-w-[360px] overflow-y-auto rounded-t-[28px] bg-[#f4f5f8] px-3 pb-0 pt-0 ${dragging ? "" : "transition-transform duration-200"}`}
      >
        <div className="sticky top-0 z-20 -mx-3 mb-2 flex justify-center bg-[#f4f5f8] px-3 pt-3 pb-2">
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
          <div className="flex items-center gap-2">
            <img src={StarIcon} alt="star" className="h-4 w-4" />
            <h2 className="text-[23px] font-semibold text-gray-900">
              AI 투자 도우미
            </h2>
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
          <div className="mb-4 flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#fbf8e1]">
              <img src={WarningIcon} alt="warning" className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[17px] font-semibold leading-tight text-[#1e2433]">
                잠시만요!
              </p>
              <p className="mt-1 text-[17px] font-semibold leading-tight text-[#1e2433]">
                위험 신호가 감지되었습니다.
              </p>
            </div>
          </div>

          <p className="mb-4 text-[14px] leading-snug text-[#76819a]">
            AI가 분석한 실시간 데이터를 확인 후 결정하세요.
          </p>

          <div className="mb-5 flex items-center rounded-full bg-gray-2 p-1">
            <div className="flex items-center gap-2 px-3 py-2 text-[17px] font-medium text-[#2f3850]">
              <img src={HeartbeatIcon} alt="risk" className="h-4 w-4" />
              투자 위험도
            </div>
            <div className="ml-auto rounded-full border border-[#efc27c] bg-[#f5ead7] px-4 py-1 text-[14px] font-semibold text-[#de6f2f]">
              {isBuy ? "매우 높음" : "높음"}
            </div>
          </div>

          <div className="mb-3 flex items-center gap-2 text-[17px] font-semibold text-[#1f2740]">
            <span className="inline-block h-6 w-[6px] rounded-full bg-[#7a7ae5]" />
            최신 뉴스 요약
          </div>

          <div className="space-y-3">
            {newsItems.map((item) => (
              <article
                key={item.title}
                className="rounded-[24px] border border-[#e6e8f0] bg-[#fbfcff] px-4 py-4"
              >
                <div className="mb-2 flex items-center justify-between text-[14px]">
                  <div className="flex items-center gap-1 text-[#6e74e7]">
                    <MaskIcon
                      svg={item.icon}
                      alt="news"
                      className="h-4 w-4 text-primary"
                    />
                    <span className="font-semibold">{item.title}</span>
                  </div>
                  <span className="text-[#9aa3b8]">{item.time}</span>
                </div>
                <p className="text-[13px] leading-snug text-[#293149]">
                  {item.desc}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-5 rounded-[24px] border border-[#d7d8f2] bg-[#f2f3ff] p-4">
            <div className="mb-2 flex items-center gap-2 text-[17px] font-semibold text-[#6c70de]">
              <MaskIcon
                svg={RobotIconRaw}
                alt="robot"
                className="h-6 w-6 text-primary"
              />
              AI 어드바이저 조언
            </div>
            <p className="text-[13px] leading-snug text-[#5b6282]">
              단기 변동성이 높은 구간입니다. 진입이 필요하다면 분할로 접근하고,
              손절 기준을 먼저 설정한 뒤 거래하세요.
            </p>
          </div>
        </section>

        <div className="sticky bottom-0 z-30 -mx-3 mt-2  bg-transparent px-3 pb-[calc(env(safe-area-inset-bottom,0px)+8px)] pt-2 shadow-[0_-8px_16px_rgba(22,28,45,0.06)]">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-transparent" />

          <button
            type="button"
            onClick={onClose}
            className="mb-3 flex h-14 w-full items-center justify-center gap-2 rounded-full border border-secondary bg-secondary text-[17px] font-semibold text-white"
          >
            <MaskIcon
              svg={StopIconRaw}
              alt="stop"
              className="h-5 w-5 text-white"
            />
            다시 생각해볼게요
          </button>

          <button
            type="button"
            className={`h-14 w-full rounded-full text-[18px] font-bold text-white ${
              isBuy ? "bg-red-500" : "bg-blue-500"
            }`}
          >
            {isBuy ? "매수하기" : "매도하기"}
          </button>
        </div>
      </div>
    </div>
  );
}
