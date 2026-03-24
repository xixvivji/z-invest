import { useEffect, useMemo, useState } from "react";
import {
  getStockDetailAiReport,
  type StockDetailAiReportResponse,
} from "@/shared/api/ai-report";
import StarIcon from "@/shared/assets/icons/star.svg";
import NextIcon from "@/shared/assets/icons/next.svg";

interface Props {
  stockCode: string;
  onOpen: () => void;
}

type SummaryTone = "blue" | "red" | "green";

interface SummaryItemData {
  title: string;
  description: string;
  tone: SummaryTone;
}

interface SummaryItemProps extends SummaryItemData {
  index: string;
}

const FALLBACK_ITEMS: SummaryItemData[] = [
  {
    title: "AI 종합 의견 준비 중",
    description: "종목 분석이 끝나면 핵심 투자 관점을 이곳에 요약해 보여줍니다.",
    tone: "blue",
  },
  {
    title: "성장 포인트 확인 중",
    description: "수급, 실적, 가격 흐름을 바탕으로 성장 요인을 정리하고 있습니다.",
    tone: "green",
  },
  {
    title: "리스크 체크 준비 중",
    description: "변동성과 최신 뉴스 흐름을 분석해 주의 포인트를 곧 반영합니다.",
    tone: "red",
  },
];

function getOpinionLabel(opinion: string) {
  const normalized = opinion.trim().toUpperCase();

  if (normalized.includes("BUY")) {
    return {
      title: "매수 관점 우세",
      tone: "green" as const,
    };
  }

  if (normalized.includes("SELL")) {
    return {
      title: "보수적 접근 필요",
      tone: "red" as const,
    };
  }

  return {
    title: "관망 구간",
    tone: "blue" as const,
  };
}

function formatRelativeTime(value?: string) {
  if (!value) {
    return "방금 전";
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return "방금 전";
  }

  const diffMinutes = Math.max(
    1,
    Math.floor((Date.now() - parsed.getTime()) / (1000 * 60)),
  );

  if (diffMinutes < 60) {
    return `${diffMinutes}분 전`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours}시간 전`;
  }

  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}일 전`;
}

function buildSummaryItems(
  report: StockDetailAiReportResponse | null,
): SummaryItemData[] {
  if (!report) {
    return FALLBACK_ITEMS;
  }

  const opinion = getOpinionLabel(report.investmentSummary.opinion);
  const growthDescription =
    report.growthAnalysis.drivers.find((driver) => driver.trim())?.trim() ||
    report.growthAnalysis.aiView.trim() ||
    "성장 포인트를 불러오는 중입니다.";
  const primaryRisk = report.riskChecks[0];
  const latestNews = report.latestNews[0];

  return [
    {
      title: opinion.title,
      description: report.investmentSummary.summary.trim(),
      tone: opinion.tone,
    },
    {
      title: report.growthAnalysis.title.trim() || "성장 포인트",
      description: growthDescription,
      tone: "blue",
    },
    {
      title: primaryRisk
        ? `${primaryRisk.title} ${primaryRisk.levelLabel}`
        : "최신 뉴스 체크",
      description:
        primaryRisk?.description.trim() ||
        latestNews?.title.trim() ||
        "리스크와 최신 뉴스 흐름을 분석 중입니다.",
      tone: primaryRisk?.score && primaryRisk.score >= 45 ? "red" : "green",
    },
  ];
}

function SummaryHeader({ updatedLabel }: { updatedLabel: string }) {
  return (
    <div className="mb-3 flex items-center justify-between px-1">
      <div className="flex items-center gap-2">
        <img src={StarIcon} alt="star" className="h-6 w-6" />
        <span className="text-[16px] font-bold text-[#273043]">
          AI 분석 리포트 요약
        </span>
      </div>

      <span className="text-[12px] font-semibold text-[#66748f]">
        Updated {updatedLabel}
      </span>
    </div>
  );
}

function SummaryItem({ index, title, description, tone }: SummaryItemProps) {
  const colorMap: Record<SummaryTone, string> = {
    blue: "bg-[#edf2ff] text-[#4f6fd8]",
    red: "bg-[#f8edf0] text-[#d25b5b]",
    green: "bg-[#ecf7ef] text-[#4b9b5f]",
  };

  return (
    <div className="flex gap-3">
      <div
        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[15px] font-bold ${colorMap[tone]}`}
      >
        {index}
      </div>

      <div>
        <h4 className="text-[17px] font-bold text-[#1f2a3d]">{title}</h4>
        <p className="mt-1 text-[14px] leading-[1.5] text-[#6b7892]">
          {description}
        </p>
      </div>
    </div>
  );
}

export default function AiReportSummary({ stockCode, onOpen }: Props) {
  const [reportState, setReportState] = useState<{
    stockCode: string;
    report: StockDetailAiReportResponse;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;

    getStockDetailAiReport(stockCode)
      .then((data) => {
        if (!cancelled) {
          setReportState({ stockCode, report: data });
        }
      })
      .catch((error) => {
        console.error("Failed to load AI report summary", error);
      });

    return () => {
      cancelled = true;
    };
  }, [stockCode]);

  const report =
    reportState?.stockCode === stockCode ? reportState.report : null;
  const summaryItems = useMemo(() => buildSummaryItems(report), [report]);
  const updatedLabel = formatRelativeTime(report?.generatedAt);

  return (
    <section className="mt-6 px-3">
      <SummaryHeader updatedLabel={updatedLabel} />

      <div className="rounded-[30px] border border-[#d9e0f5] bg-white p-5 shadow-[0_6px_16px_rgba(36,58,124,0.08)]">
        <div className="space-y-7">
          {summaryItems.map((item, index) => (
            <SummaryItem
              key={`${item.title}-${index}`}
              index={String(index + 1)}
              title={item.title}
              description={item.description}
              tone={item.tone}
            />
          ))}
        </div>

        <button
          onClick={onOpen}
          className="mt-7 flex h-[45px] w-full items-center justify-center gap-3 rounded-full border border-gray-200 bg-gray-50 text-[15px] font-semibold text-[#222a3a] active:scale-[0.99]"
        >
          리포트 전체 보기
          <img src={NextIcon} alt="next" className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
}
