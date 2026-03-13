import { useEffect, useRef, useState } from "react";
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
  onClose: () => void;
}

const newsList = [
  {
    tone: "긍정적",
    title: '"갤럭시 S24 온디바이스 AI 탑재 확정"... 모바일 부문 실적 견인 기대',
    source: "매일경제 · 2시간 전",
    toneColor: "text-blue-500",
    toneBg: "bg-blue-50",
  },
  {
    tone: "중립",
    title: "외국인 투자자, 5거래일 연속 순매수 행진... 기관은 관망세",
    source: "한국경제 · 5시간 전",
    toneColor: "text-gray-500",
    toneBg: "bg-gray-100",
  },
  {
    tone: "매우 긍정적",
    title: "메모리 반도체 가격 상승폭 확대, 4분기 실적 서프라이즈 예고",
    source: "조선비즈 · 12시간 전",
    toneColor: "text-emerald-600",
    toneBg: "bg-emerald-50",
  },
];

export default function AiReportModal({ onClose }: AiReportModalProps) {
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
    <div className="fixed inset-0 z-[220] flex items-end justify-center">
      <div onClick={onClose} className="absolute inset-0 bg-black/55" />

      <div
        style={{ transform: `translateY(${sheetOffset}px)` }}
        className={`relative h-[84vh] max-h-[84vh] w-full max-w-[360px] overflow-y-auto rounded-t-[28px] bg-[#f6f7fb] px-3 pb-4 pt-0 ${dragging ? "" : "transition-transform duration-200"}`}
      >
        <div className="sticky top-0 z-20 -mx-3 mb-3 flex justify-center bg-[#f6f7fb] px-3 pt-3 pb-3">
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
              AI 리포트 상세
            </h2>
          </div>
          <button onClick={onClose} className="p-1">
            <img src={XIcon} alt="close" className="h-4 w-4" />
          </button>
        </div>

        <div className="mb-3 rounded-2xl bg-gradient-to-br from-[#3f82f7] via-[#2d63eb] to-[#1f49d5] p-4 text-white shadow-lg">
          <div className="mb-2 inline-flex items-center rounded-[4px]  bg-white/10 px-2 py-1 text-[11px] font-medium backdrop-blur-md">
            삼성전자 (005930)
          </div>
          <h3 className="leading-tight text-[30px] font-bold">
            반도체 사이클 회복과 디바이스 혁신의 시너지
          </h3>
          <p className="mt-2 text-[15px] text-blue-100">
            업데이트: 2023.10.24 09:30 기준 분석
          </p>
        </div>

        <div className="space-y-3">
          <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center gap-2 text-lg font-semibold text-gray-900">
              <img src={InvestIcon} alt="invest" className="h-5 w-5" />
              <span>1. 투자 핵심 요약</span>
            </div>

            <div className="mb-3 rounded-2xl bg-[#f6f8fc] p-3">
              <div className="grid grid-cols-2 gap-2">
                <div className="border-r border-gray-200 pr-2">
                  <div className="text-xs text-gray-500">AI 종합 의견</div>
                  <div className="mt-1 flex items-center gap-1 text-xl font-bold text-emerald-500">
                    <img src={UpIcon} alt="up" className="h-5 w-5" />
                    <span>매수 (Buy)</span>
                  </div>
                </div>
                <div className="pl-2 text-right">
                  <div className="text-xs text-gray-500">목표 주가</div>
                  <div className="mt-1 text-xl font-bold text-gray-900">
                    92,000원
                  </div>
                  <div className="text-xs font-semibold text-emerald-500">
                    +25.6% 상승 여력
                  </div>
                </div>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-gray-700">
              메모리 반도체 가격 반등이 본격화되며 실적 턴어라운드가 가시화되고
              있습니다. HBM3 공급 확대와 온디바이스 AI 시장 개화에 따른 모바일
              부문 수익성 개선이 기대됩니다. 장기 투자 관점에서 매력적인 진입
              구간입니다.
            </p>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center gap-2 text-lg font-semibold text-gray-900">
              <img src={ChartIcon} alt="chart" className="h-5 w-5" />
              <span>2. 성장성 분석</span>
            </div>

            <div className="mb-2 flex items-center justify-between text-sm text-gray-600">
              <span>예상 매출 추이</span>
              <span>(단위: 조원)</span>
            </div>

            <div className="rounded-xl bg-[#f8f9fc] p-3">
              <div className="mb-2 grid grid-cols-3 text-center text-sm text-gray-400">
                <span>283</span>
                <span>315</span>
                <span className="font-bold text-[#3f82f7]">352</span>
              </div>
              <div className="mb-3 grid grid-cols-3 text-center text-xs text-gray-500">
                <span>23(E)</span>
                <span>24(E)</span>
                <span>25(E)</span>
              </div>
            </div>

            <div className="mt-3 rounded-xl bg-[#eaf2ff] px-3 py-2 text-sm text-[#2f5ec8]">
              <span className="font-semibold">AI View:</span> 내년 2분기부터 HBM
              매출 비중이 유의미하게 상승하며 전사 영업이익률 개선을 견인할
              것으로 분석됩니다.
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center gap-2 text-lg font-semibold text-gray-900">
              <img src={WarningIcon} alt="warning" className="h-5 w-5" />
              <span>3. 리스크 체크</span>
            </div>

            <div className="mb-3">
              <div className="mb-1 flex items-center justify-between text-sm font-semibold">
                <span>시장 변동성 (Market Volatility)</span>
                <span className="text-amber-500">보통 (Medium)</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                <div className="h-full w-[64%] rounded-full bg-amber-400" />
              </div>
              <p className="mt-2 text-sm text-gray-600">
                지정학적 리스크 및 거시 경제 불확실성에 따른 단기 변동성 존재.
              </p>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between text-sm font-semibold">
                <span>업계 경쟁 (Competition)</span>
                <span className="text-red-500">높음 (High)</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                <div className="h-full w-[86%] rounded-full bg-red-400" />
              </div>
              <p className="mt-2 text-sm text-gray-600">
                HBM 시장 및 파운드리 부문에서 주요 경쟁사와의 기술 경쟁 심화.
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center gap-2 text-lg font-semibold text-gray-900">
              <img src={NewsIcon} alt="news" className="h-5 w-5" />
              <span>4. 최신 관련 뉴스</span>
            </div>

            <ul className="space-y-3">
              {newsList.map((item) => (
                <li
                  key={item.title}
                  className="border-b border-gray-100 pb-3 last:border-b-0 last:pb-0"
                >
                  <span
                    className={`inline-block rounded-md px-2 py-0.5 text-xs font-semibold ${item.toneBg} ${item.toneColor}`}
                  >
                    {item.tone}
                  </span>
                  <p className="mt-1 text-sm font-medium text-gray-800">
                    {item.title}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">{item.source}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center gap-2 text-lg font-semibold text-gray-900">
              <img src={ArrowIcon} alt="arrow" className="h-5 w-5" />
              <span>5. 동종 업계 비교</span>
            </div>

            <div className="mb-2 text-sm font-semibold text-gray-700">
              영업이익률 (Operating Margin)
            </div>
            <div className="space-y-2 text-sm">
              <div className="grid grid-cols-[56px_1fr_52px] items-center gap-2 font-medium">
                <span className="text-[clamp(11px,3.6vw,14px)] leading-tight">
                  삼성전자
                </span>
                <div className="h-3 rounded-full bg-gray-200">
                  <div className="h-full w-[62%] rounded-full bg-[#3f82f7]" />
                </div>
                <span className="text-right">12.5%</span>
              </div>
              <div className="grid grid-cols-[56px_1fr_52px] items-center gap-2">
                <span className="text-[clamp(11px,3.6vw,14px)] leading-tight">
                  SK하이닉스
                </span>
                <div className="h-3 rounded-full bg-gray-200">
                  <div className="h-full w-[42%] rounded-full bg-[#8da2c1]" />
                </div>
                <span className="text-right">-5.2%</span>
              </div>
              <div className="grid grid-cols-[56px_1fr_52px] items-center gap-2">
                <span className="text-[clamp(11px,3.6vw,14px)] leading-tight">
                  TSMC
                </span>
                <div className="h-3 rounded-full bg-gray-200">
                  <div className="h-full w-[86%] rounded-full bg-[#8da2c1]" />
                </div>
                <span className="text-right">38.2%</span>
              </div>
            </div>
          </section>

          <section className="rounded-2xl  bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center gap-2 text-lg font-semibold text-gray-900">
              <img src={Search2Icon} alt="serch2" className="h-5 w-5" />
              <span>6. 밸류에이션 분석</span>
            </div>

            <div className="mb-5 text-sm text-gray-700">
              52주 변동폭 내 현재 주가 위치
            </div>
            <div className="mb-3 rounded-full bg-gradient-to-r from-[#ff4d6d] via-[#ffa31a] to-[#00c853] p-[2px]">
              <div className="relative h-2 rounded-full bg-white/65">
                <div className="absolute right-[22%] top-1/2 h-4 w-4 -translate-y-1/2 rounded-full border-2 border-[#3f82f7] bg-white" />
              </div>
            </div>
            <div className="mb-4 flex justify-between text-sm text-gray-600">
              <div>
                <div>52주 최저</div>
                <div className="font-semibold text-gray-800">54,500원</div>
              </div>
              <div className="text-right">
                <div>52주 최고</div>
                <div className="font-semibold text-gray-800">75,800원</div>
              </div>
            </div>

            <p className="rounded-xl bg-gray-50 px-3 py-2 text-sm text-gray-700">
              현재 주가는 52주 고점 대비 5% 하단에 위치해 있으며, 실적 회복
              기대감으로 상당 탄력적 시도가 예상됩니다.
            </p>
          </section>
        </div>

        <button className="mt-4  flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#3f82f7] text-base font-semibold text-white shadow-[0_10px_18px_rgba(63,130,247,0.35)]">
          <img src={MoneyIcon} alt="invest" className="h-5 w-5" />
          삼성전자 투자하기
        </button>
      </div>
    </div>
  );
}
