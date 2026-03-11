import StarIcon from "@/shared/assets/icons/star.svg";
import NextIcon from "@/shared/assets/icons/next.svg";

interface Props {
  onOpen: () => void;
}

type SummaryTone = "blue" | "red" | "green";

interface SummaryItemProps {
  index: string;
  title: string;
  description: string;
  tone: SummaryTone;
}

function SummaryHeader() {
  return (
    <div className="mb-3 flex items-center justify-between px-1">
      <div className="flex items-center gap-2">
        <img src={StarIcon} alt="star" className="h-6 w-6" />
        <span className="text-[16px] font-bold text-[#273043]">
          AI 분석 리포트 요약
        </span>
      </div>

      <span className="text-[12px] font-semibold text-[#66748f]">
        Updated 10m ago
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

export default function AiReportSummary({ onOpen }: Props) {
  return (
    <section className="mt-6 px-3">
      <SummaryHeader />

      <div className="rounded-[30px] border border-[#d9e0f5] bg-white p-5 shadow-[0_6px_16px_rgba(36,58,124,0.08)]">
        <div className="space-y-7">
          <SummaryItem
            index="1"
            title="긍정적 실적 전망"
            description="3분기 예상 매출이 시장 컨센서스를 상회할 것으로 예측되며, 마진율 개선이 기대됩니다."
            tone="blue"
          />

          <SummaryItem
            index="2"
            title="단기 변동성 주의"
            description="CEO의 최근 발언과 규제 관련 뉴스로 인해 이번 주 높은 주가 변동성이 예상됩니다."
            tone="red"
          />

          <SummaryItem
            index="3"
            title="기술적 매수 신호"
            description="RSI 지표와 이동평균선 분석 결과, 현재 구간에서 강력한 매수 신호가 포착되었습니다."
            tone="green"
          />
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
