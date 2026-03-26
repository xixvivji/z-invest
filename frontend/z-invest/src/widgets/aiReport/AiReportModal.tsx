import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getStockDetailAiReport,
  type StockDetailAiReportLatestNewsItem,
  type StockDetailAiReportPeerComparisonItem,
  type StockDetailAiReportResponse,
  type StockDetailAiReportRiskCheckItem,
} from "@/shared/api/ai-report";
import StarIcon from "@/shared/assets/icons/star.svg";
import InvestIcon from "@/shared/assets/icons/invest.svg";
import ChartIcon from "@/shared/assets/icons/chart.svg";
import WarningIcon from "@/shared/assets/icons/warning.svg";
import NewsIcon from "@/shared/assets/icons/news.svg";
import ArrowIcon from "@/shared/assets/icons/arrow.svg";
import MoneyIcon from "@/shared/assets/icons/money.svg";
import Search2Icon from "@/shared/assets/icons/serch2.svg";
import UpIcon from "@/shared/assets/icons/up.svg";
import DownIcon from "@/shared/assets/icons/down.svg";
import NoChangeIcon from "@/shared/assets/icons/NoChange.svg";
import XIcon from "@/shared/assets/icons/X.svg";
import TabIcon from "@/shared/assets/icons/tab.svg";
import RobotIcon from "@/shared/assets/icons/robot.svg";

interface AiReportModalProps {
  stockCode: string;
  stockName?: string;
  onClose: () => void;
}

function buildFallbackReport(
  stockCode: string,
  stockName?: string,
): StockDetailAiReportResponse {
  const resolvedName = stockName || "종목";
  const stockLabel = `${resolvedName} (${stockCode})`;

  return {
    reportTitle: "AI 리포트 상세",
    header: {
      stockLabel,
      title: `${resolvedName} 종목 상세 분석`,
      updatedAt: "업데이트 정보를 불러오는 중입니다.",
    },
    investmentSummary: {
      opinion: "HOLD",
      targetPrice: 0,
      upsideRate: 0,
      summary:
        "실시간 AI 리포트를 불러오지 못해 기본 안내만 표시하고 있습니다.",
    },
    growthAnalysis: {
      annualRevenueTitle: "예상 매출 추이",
      annualRevenueUnit: "단위: 조원",
      annualRevenues: [
        { year: 2023, revenue: 12.8, isEstimate: false },
        { year: 2024, revenue: 13.6, isEstimate: false },
        { year: 2025, revenue: 14.4, isEstimate: false },
        { year: 2026, revenue: 15.2, isEstimate: true },
      ],
      title: "성장성 분석",
      drivers: ["실데이터가 연결되면 성장 동력이 여기에 표시됩니다."],
      aiView: "AI 서버 응답이 오면 이 영역이 실제 데이터로 바뀝니다.",
    },
    riskChecks: [
      {
        title: "시장 변동성",
        levelLabel: "확인 중",
        score: 50,
        description: "리스크 데이터를 불러오는 중입니다.",
      },
    ],
    latestNews: [
      {
        toneLabel: "대기",
        title: "최신 뉴스 데이터를 불러오는 중입니다.",
        source: "AI Report",
        publishedAt: "-",
        sentiment: "neutral",
        url: "",
      },
    ],
    peerComparisons: [
      {
        name: resolvedName,
        metric: "비교 지표",
        value: 0,
        highlighted: true,
      },
    ],
    valuation: {
      currentPositionPercent: 50,
      currentPrice: 0,
      lowPrice: 0,
      highPrice: 0,
      insight: "밸류에이션 데이터를 불러오는 중입니다.",
    },
    generatedAt: undefined,
  };
}

function formatPrice(value: number) {
  if (!value) return "-";
  return `${value.toLocaleString("ko-KR")}원`;
}

function formatUpsideRate(value: number) {
  if (!Number.isFinite(value)) return "-";
  const prefix = value > 0 ? "+" : "";
  return `${prefix}${value.toFixed(1)}% 상승 여력`;
}

function getOpinionTone(opinion: string) {
  const normalized = opinion.trim().toUpperCase();

  if (normalized.includes("BUY")) {
    return {
      label: "매수 (Buy)",
      textClass: "text-emerald-500",
      icon: UpIcon,
    };
  }

  if (normalized.includes("SELL")) {
    return {
      label: "매도 (Sell)",
      textClass: "text-red-500",
      icon: DownIcon,
    };
  }

  return {
    label: "보유 (Hold)",
    textClass: "text-amber-500",
    icon: NoChangeIcon,
  };
}

function getRiskTone(score: number) {
  if (score >= 70) {
    return {
      textClass: "text-red-500",
      barClass: "bg-red-400",
    };
  }

  if (score >= 40) {
    return {
      textClass: "text-amber-500",
      barClass: "bg-amber-400",
    };
  }

  return {
    textClass: "text-emerald-500",
    barClass: "bg-emerald-400",
  };
}

function getNewsTone(item: StockDetailAiReportLatestNewsItem) {
  const sentiment = item.sentiment.toLowerCase();
  const label = item.toneLabel;

  const isPositive = sentiment.includes("positive") || label === "긍정";
  const isNegative = sentiment.includes("negative") || label === "부정";

  if (isPositive) {
    return {
      toneColor: "text-emerald-600",
      toneBg: "bg-emerald-50",
    };
  }

  if (isNegative) {
    return {
      toneColor: "text-red-500",
      toneBg: "bg-red-50",
    };
  }

  return {
    toneColor: "text-yellow-600",
    toneBg: "bg-yellow-50",
  };
}

function getPeerBarWidth(
  item: StockDetailAiReportPeerComparisonItem,
  maxValue: number,
) {
  if (maxValue <= 0) return "0%";
  return `${Math.max(8, (Math.abs(item.value) / maxValue) * 100)}%`;
}

function formatRevenueValue(value: number) {
  if (!Number.isFinite(value) || value <= 0) return "-";
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded)
    ? rounded.toLocaleString("ko-KR")
    : rounded.toLocaleString("ko-KR", {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      });
}

export default function AiReportModal({
  stockCode,
  stockName,
  onClose,
}: AiReportModalProps) {
  const navigate = useNavigate();
  const SHEET_HEIGHT_VH = 84;
  const startY = useRef(0);
  const startOffset = useRef(0);
  const [sheetOffset, setSheetOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [reportData, setReportData] = useState<StockDetailAiReportResponse | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    setIsLoading(true);
    setLoadFailed(false);

    const loadReport = async () => {
      const data = await getStockDetailAiReport(stockCode);
      const annualRevenues = data.growthAnalysis?.annualRevenues ?? [];

      if (annualRevenues.length === 0) {
        try {
          return await getStockDetailAiReport(stockCode, true);
        } catch (error) {
          console.warn(
            "Failed to refresh stock detail AI report after empty growth data",
            error,
          );
          return data;
        }
      }

      return data;
    };

    loadReport()
      .then((data) => {
        if (!cancelled) {
          setReportData(data);
        }
      })
      .catch((error) => {
        console.error("Failed to load stock detail AI report", error);
        if (!cancelled) {
          setLoadFailed(true);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [stockCode]);

  const handleInvestClick = () => {
    onClose();
    navigate("/stock/buy", {
      state: {
        stockCode,
        stockName,
      },
    });
  };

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

  const report = reportData ?? buildFallbackReport(stockCode, stockName);
  const opinionTone = getOpinionTone(report.investmentSummary.opinion);
  const maxPeerValue = Math.max(
    ...report.peerComparisons.map((item) => Math.abs(item.value)),
    1,
  );
  const annualRevenuePoints = report.growthAnalysis.annualRevenues ?? [];
  const maxAnnualRevenue = Math.max(
    ...annualRevenuePoints.map((item) => item.revenue),
    1,
  );
  const ctaLabel = stockName ? `${stockName} 투자하기` : "종목 투자하기";

  return (
    <div className="fixed inset-0 z-[220] flex items-end justify-center">
      <div onClick={onClose} className="absolute inset-0 bg-black/55" />

      <div
        style={{ transform: `translateY(${sheetOffset}px)` }}
        className={`relative h-[84vh] max-h-[84vh] w-full max-w-[360px] overflow-y-auto rounded-t-[28px] bg-[#f6f7fb] px-3 pb-4 pt-0 ${dragging ? "" : "transition-transform duration-200"}`}
      >
        <div className="sticky top-0 z-20 -mx-3 mb-3 flex justify-center bg-[#f6f7fb] px-3 pb-3 pt-3">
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
              {report.reportTitle}
            </h2>
          </div>
          <button onClick={onClose} className="p-1">
            <img src={XIcon} alt="close" className="h-4 w-4" />
          </button>
        </div>

        {isLoading ? (
          <div className="mb-3 rounded-2xl border border-[#d9e0f5] bg-[#eef4ff] px-4 py-3 text-sm font-medium text-[#365fc5]">
            AI 리포트를 불러오는 중입니다.
          </div>
        ) : loadFailed ? (
          <div className="mb-3 rounded-2xl border border-[#f0d8d8] bg-[#fff4f4] px-4 py-3 text-sm font-medium text-[#c25555]">
            실시간 리포트를 불러오지 못해 기본 내용을 표시하고 있습니다.
          </div>
        ) : null}

        <div className="relative mb-3 rounded-2xl bg-gradient-to-br from-[#3f82f7] via-[#2d63eb] to-[#1f49d5] p-4 text-white shadow-lg overflow-hidden">
          <img
            src={RobotIcon}
            alt="robot"
            className="absolute right-4 top-4 w-24 opacity-20 pointer-events-none"
          />
          <div className="mb-2 inline-flex items-center rounded-[4px] bg-white/10 px-2 py-1 text-[11px] font-medium backdrop-blur-md">
            {report.header.stockLabel}
          </div>
          <h3 className="text-[30px] font-bold leading-tight">
            {report.header.title}
          </h3>
          <p className="mt-2 text-[15px] text-blue-100">
            {report.header.updatedAt}
          </p>
        </div>

        <div className="space-y-3">
          <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center gap-2 text-lg font-semibold text-gray-900">
              <img src={InvestIcon} alt="invest" className="h-5 w-5" />
              <span>1. 투자 판단 요약</span>
            </div>

            <div className="mb-3 rounded-2xl bg-[#f6f8fc] p-3">
              <div className="grid grid-cols-2 gap-2">
                <div className="border-r border-gray-200 pr-2">
                  <div className="text-xs text-gray-500">AI 종합 의견</div>
                  <div
                    className={`mt-1 flex items-center gap-1 text-xl font-bold ${opinionTone.textClass}`}
                  >
                    <img src={opinionTone.icon} alt="opinion" className="h-5 w-5" />
                    <span>{opinionTone.label}</span>
                  </div>
                </div>
                <div className="pl-2 text-right">
                  <div className="text-xs text-gray-500">목표 주가</div>
                  <div className="mt-1 text-xl font-bold text-gray-900">
                    {formatPrice(report.investmentSummary.targetPrice)}
                  </div>
                  <div className="text-xs font-semibold text-emerald-500">
                    {formatUpsideRate(report.investmentSummary.upsideRate)}
                  </div>
                </div>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-gray-700">
              {report.investmentSummary.summary}
            </p>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center gap-2 text-lg font-semibold text-gray-900">
              <img src={ChartIcon} alt="chart" className="h-5 w-5" />
              <span>2. {report.growthAnalysis.title}</span>
            </div>

            <div className="rounded-xl bg-[#f8f9fc] p-4">
              <div className="mb-4 flex items-center justify-between text-sm font-semibold text-gray-700">
                <span>{report.growthAnalysis.annualRevenueTitle}</span>
                <span className="text-xs text-gray-500">
                  ({report.growthAnalysis.annualRevenueUnit})
                </span>
              </div>

              <div className="flex h-48 items-end justify-between gap-3">
                {(annualRevenuePoints.length > 0
                  ? annualRevenuePoints
                  : [
                      { year: 2023, revenue: 0, isEstimate: false },
                      { year: 2024, revenue: 0, isEstimate: false },
                      { year: 2025, revenue: 0, isEstimate: false },
                      { year: 2026, revenue: 0, isEstimate: true },
                    ]
                ).map((item) => (
                  <div
                    key={`${item.year}-${item.isEstimate ? "estimate" : "actual"}`}
                    className="flex flex-1 flex-col items-center gap-2"
                  >
                    <span
                      className={`text-base font-bold ${
                        item.isEstimate ? "text-[#3f82f7]" : "text-[#64748b]"
                      }`}
                    >
                      {annualRevenuePoints.length > 0
                        ? formatRevenueValue(item.revenue)
                        : "-"}
                    </span>
                    <div className="flex h-24 items-end">
                      <div
                        className={`w-10 rounded-t-[14px] ${
                          annualRevenuePoints.length === 0
                            ? "bg-[#e5e7eb]"
                            : item.isEstimate
                              ? "bg-[#3f82f7]"
                              : "bg-[#cdd9ee]"
                        }`}
                        style={{
                          height:
                            annualRevenuePoints.length === 0
                              ? "24px"
                              : `${Math.max(
                                  24,
                                  (item.revenue / maxAnnualRevenue) * 96,
                                )}px`,
                        }}
                      />
                    </div>
                    <span
                      className={`text-sm font-semibold ${
                        item.isEstimate ? "text-[#1f2a3d]" : "text-gray-500"
                      }`}
                    >
                      {String(item.year).slice(-2)}
                      {item.isEstimate ? "(E)" : ""}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-3 rounded-xl bg-[#eaf2ff] px-3 py-2 text-sm text-[#2f5ec8]">
              <span className="font-semibold">AI View:</span>{" "}
              {report.growthAnalysis.aiView}
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center gap-2 text-lg font-semibold text-gray-900">
              <img src={WarningIcon} alt="warning" className="h-5 w-5" />
              <span>3. 리스크 체크</span>
            </div>

            <div className="space-y-4">
              {report.riskChecks.map((item: StockDetailAiReportRiskCheckItem) => {
                const tone = getRiskTone(item.score);

                return (
                  <div key={item.title}>
                    <div className="mb-1 flex items-center justify-between text-sm font-semibold">
                      <span>{item.title}</span>
                      <span className={tone.textClass}>{item.levelLabel}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                      <div
                        className={`h-full rounded-full ${tone.barClass}`}
                        style={{
                          width: `${Math.max(8, Math.min(100, item.score))}%`,
                        }}
                      />
                    </div>
                    <p className="mt-2 text-sm text-gray-600">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center gap-2 text-lg font-semibold text-gray-900">
              <img src={NewsIcon} alt="news" className="h-5 w-5" />
              <span>4. 최신 관련 뉴스</span>
            </div>

            <ul className="space-y-3">
              {report.latestNews.map((item: StockDetailAiReportLatestNewsItem) => {
                const tone = getNewsTone(item);

                return (
                  <li
                    key={`${item.title}-${item.publishedAt}`}
                    className="border-b border-gray-100 pb-3 last:border-b-0 last:pb-0"
                  >
                    <span
                      className={`inline-block rounded-md px-2 py-0.5 text-xs font-semibold ${tone.toneBg} ${tone.toneColor}`}
                    >
                      {item.toneLabel}
                    </span>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 block text-sm font-medium text-gray-800 hover:text-blue-600 hover:underline"
                    >
                      {item.title}
                    </a>
                    <p className="mt-1 text-xs text-gray-500">
                      {item.source} · {item.publishedAt}
                    </p>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center gap-2 text-lg font-semibold text-gray-900">
              <img src={ArrowIcon} alt="arrow" className="h-5 w-5" />
              <span>5. 동종 업계 비교</span>
            </div>

            <div className="mb-2 text-sm font-semibold text-gray-700">
              {report.peerComparisons[0]?.metric || "비교 지표"}
            </div>
            <div className="space-y-2 text-sm">
              {report.peerComparisons.map(
                (item: StockDetailAiReportPeerComparisonItem) => (
                  <div
                    key={`${item.name}-${item.metric}`}
                    className="grid grid-cols-[72px_1fr_64px] items-center gap-2"
                  >
                    <span
                      className={`text-[clamp(11px,3.6vw,14px)] leading-tight ${
                        item.highlighted
                          ? "font-semibold text-[#1f2a3d]"
                          : "text-gray-600"
                      }`}
                    >
                      {item.name}
                    </span>
                    <div className="h-3 rounded-full bg-gray-200">
                      <div
                        className={`h-full rounded-full ${
                          item.highlighted ? "bg-[#3f82f7]" : "bg-[#8da2c1]"
                        }`}
                        style={{ width: getPeerBarWidth(item, maxPeerValue) }}
                      />
                    </div>
                    <span className="text-right">{item.value}</span>
                  </div>
                ),
              )}
            </div>
          </section>

          <section className="rounded-2xl bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center gap-2 text-lg font-semibold text-gray-900">
              <img src={Search2Icon} alt="search" className="h-5 w-5" />
              <span>6. 밸류에이션 분석</span>
            </div>

            <div className="mb-5 text-sm text-gray-700">
              52주 밴드 내 현재 주가 위치
            </div>
            <div className="mb-3 rounded-full bg-gradient-to-r from-[#ff4d6d] via-[#ffa31a] to-[#00c853] p-[2px]">
              <div className="relative h-2 rounded-full bg-white/65">
                <div
                  className="absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full border-2 border-[#3f82f7] bg-white"
                  style={{
                    left: `calc(${Math.max(
                      0,
                      Math.min(100, report.valuation.currentPositionPercent),
                    )}% - 8px)`,
                  }}
                />
              </div>
            </div>
            <div className="mb-4 flex justify-between text-sm text-gray-600">
              <div>
                <div>52주 최저</div>
                <div className="font-semibold text-gray-800">
                  {formatPrice(report.valuation.lowPrice)}
                </div>
              </div>
              <div className="text-center">
                <div>현재가</div>
                <div className="font-semibold text-gray-800">
                  {formatPrice(report.valuation.currentPrice)}
                </div>
              </div>
              <div className="text-right">
                <div>52주 최고</div>
                <div className="font-semibold text-gray-800">
                  {formatPrice(report.valuation.highPrice)}
                </div>
              </div>
            </div>

            <p className="rounded-xl bg-gray-50 px-3 py-2 text-sm text-gray-700">
              {report.valuation.insight}
            </p>
          </section>
        </div>

        <button
          type="button"
          onClick={handleInvestClick}
          className="mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#3f82f7] text-base font-semibold text-white shadow-[0_10px_18px_rgba(63,130,247,0.35)]"
        >
          <img src={MoneyIcon} alt="invest" className="h-5 w-5" />
          {ctaLabel}
        </button>
      </div>
    </div>
  );
}
