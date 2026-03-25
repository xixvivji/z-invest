import { useEffect, useRef, useState } from "react";
import StarIcon from "@/shared/assets/icons/star.svg";
import Play2IconRaw from "@/shared/assets/icons/play2.svg?raw";
import SystemIconRaw from "@/shared/assets/icons/system.svg?raw";
import NewsIconRaw from "@/shared/assets/icons/news.svg?raw";
import UpIconRaw from "@/shared/assets/icons/up.svg?raw";
import RsiIconRaw from "@/shared/assets/icons/RSI.svg?raw";
import MoneyIcon from "@/shared/assets/icons/money.svg";
import XIcon from "@/shared/assets/icons/X.svg";
import TabIcon from "@/shared/assets/icons/tab.svg";
import type {
  FeedAiReportData,
  AiRiskNewsItem,
  AiIndicatorCard,
} from "./types";

interface FeedAiReportModalProps {
  open: boolean;
  data: FeedAiReportData;
  onClose: () => void;
  onInvestClick?: () => void;
}

type MaskIconProps = {
  svg: string;
  className?: string;
  alt?: string;
};

function toCurrentColorSvg(svg: string) {
  return svg
    .replace(/fill="(?!none)[^"]*"/g, 'fill="currentColor"')
    .replace(/stroke="(?!none)[^"]*"/g, 'stroke="currentColor"');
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

function getScoreToneClass(item: AiRiskNewsItem) {
  if (item.tone === "negative") {
    return {
      badge: "bg-[#fff1f1] text-[#d44c4c]",
      label: "text-[#d44c4c]",
    };
  }

  if (item.tone === "neutral") {
    return {
      badge: "bg-[#f1f4f8] text-[#657085]",
      label: "text-[#657085]",
    };
  }

  return {
    badge: "bg-[#edf6ef] text-[#2f9a58]",
    label: "text-[#2f9a58]",
  };
}

function getIndicatorValueClass(item: AiIndicatorCard) {
  return item.valueTone === "positive"
    ? "bg-[#e9f5eb] text-[#33945d]"
    : "bg-[#fff2e4] text-[#bb6a2f]";
}

function getIndicatorIcon(item: AiIndicatorCard) {
  if (item.title.includes("가격") || item.title.includes("변동성")) {
    return { svg: RsiIconRaw, alt: "rsi", className: "h-4 w-4 text-[#A855F7]" };
  }

  if (item.title.includes("RSI")) {
    return { svg: RsiIconRaw, alt: "rsi", className: "h-4 w-4 text-[#A855F7]" };
  }

  return { svg: UpIconRaw, alt: "up", className: "h-4 w-4 text-[#A855F7]" };
}

function getInvestCtaText(data: FeedAiReportData) {
  const stockNameFromLabel = data.stockLabel.split(" (")[0]?.trim();
  const stockNameFromCta = data.ctaText
    .replace("종목 리포트 보러가기", "")
    .replace("소액 투자하기", "")
    .trim();
  const stockName = stockNameFromLabel || stockNameFromCta || "이 종목";

  return `${stockName} 종목 리포트 보러가기`;
}

export default function FeedAiReportModal({
  open,
  data,
  onClose,
  onInvestClick,
}: FeedAiReportModalProps) {
  const SHEET_HEIGHT_VH = 88;
  const investCtaText = getInvestCtaText(data);
  const startY = useRef(0);
  const startOffset = useRef(0);
  const [sheetOffset, setSheetOffset] = useState(0);
  const [dragging, setDragging] = useState(false);

  const handleClose = () => {
    setDragging(false);
    setSheetOffset(0);
    onClose();
  };

  const handleNewsClick = (url?: string) => {
    if (!url) return;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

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
      handleClose();
      return;
    }

    setSheetOffset(nextOffset);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragging) return;

    setDragging(false);
    e.currentTarget.releasePointerCapture(e.pointerId);

    if (sheetOffset >= window.innerHeight * (SHEET_HEIGHT_VH / 100) * 0.35) {
      handleClose();
      return;
    }

    setSheetOffset(0);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[220] flex items-end justify-center">
      <button
        type="button"
        className="absolute inset-0 bg-black/45"
        onClick={handleClose}
        aria-label="모달 닫기"
      />

      <section
        style={{ transform: `translateY(${sheetOffset}px)` }}
        className={`relative h-[88vh] w-full max-w-[420px] overflow-hidden rounded-t-[28px] bg-[#f6f7fb] shadow-[0_-14px_36px_rgba(16,21,36,0.2)] ${dragging ? "" : "transition-transform duration-200"}`}
      >
        <header className="sticky top-0 z-20 bg-[#f6f7fb] px-5 pb-3 pt-3">
          <div className="mb-2 flex justify-center">
            <button
              type="button"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="touch-none"
              aria-label="drag handle"
            >
              <img src={TabIcon} alt="drag handle" className="h-3 w-12" />
            </button>
          </div>

          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <img src={StarIcon} alt="star" className="h-4 w-4" />
                <h2 className="text-[23px] font-semibold leading-none text-gray-900">
                  {data.reportTitle}
                </h2>
              </div>
              <p className="mt-1 pl-6 text-[13px] font-medium text-[#60697d]">
                {data.stockLabel}
              </p>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="mt-1 flex h-10 w-10 items-center justify-center rounded-full bg-[#e4e7ee]"
              aria-label="닫기"
            >
              <img src={XIcon} alt="close" className="h-4 w-4" />
            </button>
          </div>
        </header>

        <div className="h-[calc(88vh-104px)] overflow-y-auto px-4 pb-[calc(env(safe-area-inset-bottom,0px)+112px)]">
          <section className="rounded-3xl bg-white p-4 shadow-[0_3px_10px_rgba(28,33,48,0.06)]">
            <div className="mb-3 flex items-center gap-3 text-[22px] font-bold text-[#202635]">
              <MaskIcon
                svg={Play2IconRaw}
                alt="play"
                className="h-5 w-5 text-blue"
              />
              <h3>{"영상 요약"}</h3>
            </div>

            <div className="rounded-2xl bg-[#f5f6f8] px-4 py-3">
              <ul className="space-y-3">
                {data.videoSummary.map((point) => (
                  <li
                    key={point.text}
                    className="flex items-start gap-2 text-[14px] leading-snug text-[#3c4457]"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue" />
                    <span>{point.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="mt-4 rounded-3xl bg-white p-4 shadow-[0_3px_10px_rgba(28,33,48,0.06)]">
            <div className="mb-3 flex items-center gap-3 text-[22px] font-bold text-[#202635]">
              <MaskIcon
                svg={SystemIconRaw}
                alt="system"
                className="h-5 w-5 text-blue"
              />
              <h3>{data.beginnerAnalysisTitle}</h3>
            </div>

            <div className="space-y-3">
              {data.indicatorCards.map((item) => {
                const icon = getIndicatorIcon(item);

                return (
                  <article
                    key={item.title}
                    className="rounded-2xl border border-[#e5e8ee] bg-white px-4 py-3 shadow-[0_2px_8px_rgba(20,27,40,0.04)]"
                  >
                    <div className="mb-2 flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2">
                        <div className="mt-0.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#eef2ff]">
                          <MaskIcon
                            svg={icon.svg}
                            alt={icon.alt}
                            className={icon.className}
                          />
                        </div>

                        <div>
                          <h4 className="text-[18px] font-bold leading-tight text-[#202735]">
                            {item.title}
                          </h4>
                          <p className="mt-0.5 text-[14px] text-[#6c7488]">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`rounded-xl px-3 py-1 text-[14px] font-semibold ${getIndicatorValueClass(item)}`}
                      >
                        {item.valueText}
                      </span>
                    </div>

                    <p className="text-[14px] leading-snug text-[#3d4558]">
                      {item.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="mt-4 rounded-3xl bg-white p-4 shadow-[0_3px_10px_rgba(28,33,48,0.06)]">
            <div className="mb-3 flex items-center gap-3 text-[22px] font-bold text-[#202635]">
              <MaskIcon
                svg={NewsIconRaw}
                alt="news"
                className="h-5 w-5 text-blue"
              />
              <h3>{data.riskNewsTitle}</h3>
            </div>

            <div className="space-y-3">
              {data.riskNews.map((item) => {
                const toneClass = getScoreToneClass(item);
                const clickable = Boolean(item.url);

                return (
                  <article
                    key={`${item.title}-${item.publishedAt}`}
                    className={`rounded-2xl border border-[#ebedf2] bg-[#fafbfc] px-4 py-3 ${clickable ? "cursor-pointer transition-colors hover:bg-white" : ""}`}
                    onClick={() => handleNewsClick(item.url)}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex min-w-[76px] flex-col items-center justify-center rounded-xl px-2 py-2 ${toneClass.badge}`}
                      >
                        <p className="text-[18px] font-bold leading-none">
                          {item.score > 0 ? `+${item.score}` : item.score}
                        </p>
                        <p
                          className={`mt-1 text-[13px] font-semibold ${toneClass.label}`}
                        >
                          {item.label}
                        </p>
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-[#222936]">
                          {item.title}
                        </p>
                        <p className="mt-1 text-[10px] text-[#7a8296]">
                          {item.publishedAt} · {item.source}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>

        <div className="absolute bottom-2 left-0 right-0 z-30 bg-gradient-to-t from-[#f6f7fb] via-[#f6f7fb] to-transparent px-4 pb-[calc(env(safe-area-inset-bottom,0px)+12px)] pt-5">
          <button
            type="button"
            onClick={onInvestClick}
            className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-primary text-[18px] font-semibold text-white shadow-[0_6px_16px_rgba(83,94,207,0.35)]"
          >
            <img src={MoneyIcon} alt="invest" className="h-5 w-5" />
            <span>{investCtaText}</span>
          </button>
        </div>
      </section>
    </div>
  );
}
