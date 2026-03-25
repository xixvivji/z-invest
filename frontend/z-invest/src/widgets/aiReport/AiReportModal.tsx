import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getStockDetailAiReport,
  type StockDetailAiReportGrowthRevenueBar,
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
import XIcon from "@/shared/assets/icons/X.svg";
import TabIcon from "@/shared/assets/icons/tab.svg";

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
      revenueChart: {
        subtitle: "연간 매출 추이",
        unitLabel: "억원",
        bars: [
          {
            label: "23(A)",
            revenue: null,
            displayValue: "-",
            dataType: "actual",
            sourceLabel: "OpenDART Actual",
          },
          {
            label: "24(A)",
            revenue: null,
            displayValue: "-",
            dataType: "actual",
            sourceLabel: "OpenDART Actual",
          },
          {
            label: "25(A)",
            revenue: null,
            displayValue: "-",
            dataType: "actual",
            sourceLabel: "OpenDART Actual",
          },
          {
            label: "26(E)",
            revenue: null,
            displayValue: "-",
            dataType: "estimate",
            sourceLabel: "Estimate Unavailable",
          },
        ],
        estimateNote: "26(E) 추정 매출 데이터가 없어 예상치를 표시하지 못했습니다.",
      },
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
    };
  }

  if (normalized.includes("SELL")) {
    return {
      label: "매도 (Sell)",
      textClass: "text-red-500",
    };
  }

  return {
    label: "보유 (Hold)",
    textClass: "text-amber-500",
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

function getGrowthBarHeight(
  bar: StockDetailAiReportGrowthRevenueBar,
  maxRevenue: number,
) {
  if (!bar.revenue || maxRevenue <= 0) {
    return "10px";
  }

  const ratio = bar.revenue / maxRevenue;
  return `${Math.max(22, ratio * 100)}%`;
}

function getGrowthBarTone(dataType: string) {
  if (dataType === "actual") {
    return {
      barClass: "bg-[#a9c8ff]",
      capClass: "text-[#59739b]",
      chipClass: "bg-[#edf4ff] text-[#4f6fd8]",
      label: "A",
    };
  }

  if (dataType === "fallback") {
    return {
      barClass: "bg-gradient-to-t from-[#4a7df2] to-[#7ba5ff]",
      capClass: "text-[#2f5ec8]",
      chipClass: "bg-[#e8f0ff] text-[#2f5ec8]",
      label: "E*",
    };
  }

  return {
    barClass: "bg-[#3f82f7]",
    capClass: "text-[#2f5ec8]",
    chipClass: "bg-[#e8f0ff] text-[#2f5ec8]",
    label: "E",
  };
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

    getStockDetailAiReport(stockCode)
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
  const growthBars = report.growthAnalysis.revenueChart.bars;
  const maxGrowthRevenue = Math.max(
    ...growthBars.map((bar) => bar.revenue ?? 0),
    1,
  );
  const maxPeerValue = Math.max(
    ...report.peerComparisons.map((item) => Math.abs(item.value)),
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

        <div className="mb-3 rounded-2xl bg-gradient-to-br from-[#3f82f7] via-[#2d63eb] to-[#1f49d5] p-4 text-white shadow-lg">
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
                    <img src={UpIcon} alt="up" className="h-5 w-5" />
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

            <div className="rounded-[24px] bg-[#f8f9fc] p-4">
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <div className="text-[15px] font-semibold text-[#344055]">
                    {report.growthAnalysis.revenueChart.subtitle}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2 text-[11px] font-semibold">
                    <span className="rounded-full bg-[#edf4ff] px-2.5 py-1 text-[#4f6fd8]">
                      A: Actual (OpenDART)
                    </span>
                    <span className="rounded-full bg-[#e8f0ff] px-2.5 py-1 text-[#2f5ec8]">
                      E: Estimate
                    </span>
                  </div>
                </div>
                <span className="text-sm font-medium text-[#6b7892]">
                  (단위: {report.growthAnalysis.revenueChart.unitLabel})
                </span>
              </div>

              <div className="grid h-[240px] grid-cols-4 items-end gap-3">
                {growthBars.map((bar) => {
                  const tone = getGrowthBarTone(bar.dataType);
                  const hasValue = Boolean(bar.revenue);

                  return (
                    <div
                      key={bar.label}
                      className="flex h-full flex-col items-center justify-end"
                    >
                      <div
                        className={`mb-3 text-[13px] font-semibold ${tone.capClass}`}
                      >
                        {bar.displayValue}
                      </div>
                      <div className="flex h-[148px] items-end">
                        {hasValue ? (
                          <div
                            className={`w-11 rounded-t-[14px] shadow-[0_8px_18px_rgba(63,130,247,0.16)] ${tone.barClass}`}
                            style={{
                              height: getGrowthBarHeight(bar, maxGrowthRevenue),
                            }}
                          />
                        ) : (
                          <div className="h-2 w-11 rounded-full border border-dashed border-[#b9c5da] bg-white" />
                        )}
                      </div>
                      <div className="mt-4 text-[13px] font-semibold text-[#334155]">
                        {bar.label}
                      </div>
                      <div
                        className={`mt-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${tone.chipClass}`}
                      >
                        {tone.label}
                      </div>
                    </div>
                  );
                })}
              </div>

              {report.growthAnalysis.revenueChart.estimateNote ? (
                <div className="mt-4 rounded-2xl border border-[#d7e4ff] bg-white px-3 py-2 text-[12px] leading-relaxed text-[#55719c]">
                  {report.growthAnalysis.revenueChart.estimateNote}
                </div>
              ) : null}
            </div>

            <div className="mt-3 rounded-xl bg-[#eaf2ff] px-3 py-2 text-sm leading-relaxed text-[#2f5ec8]">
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
                    <p className="mt-1 text-sm font-medium text-gray-800">
                      {item.title}
                    </p>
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
