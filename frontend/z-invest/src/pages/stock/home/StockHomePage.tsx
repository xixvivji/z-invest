import { useState } from "react";
import { Header, getIconStyle } from "@/widgets/header/Header";
import type { ChartType } from "@/widgets/stockChart/ChartTabs";

import StockPriceSection from "@/widgets/stockPrice/StockPriceSetion";
import ChartTabs from "@/widgets/stockChart/ChartTabs";
import StockChart from "@/widgets/stockChart/StockChart";
import StockStats from "@/widgets/stockStats/StockStats";

import AiReportSummary from "@/widgets/aiReport/AiReportSummary";
import AiReportModal from "@/widgets/aiReport/AiReportModal";

import TradeButtons from "@/features/tradeStock/TradeButtons";

const StockHomePage = () => {
  const [reportOpen, setReportOpen] = useState(false);
  const [chartType, setChartType] = useState<ChartType>("day");

  return (
    <div className="w-full max-w-[360px] mx-auto bg-gray-100 min-h-screen overflow-x-hidden">
      {/* 상단바 */}
      <Header
        // positionClass="relative"
        backgroundClass="bg-gray-100 backdrop-blur-0"
        title={
          <div className="flex flex-col items-center">
            <span className="text-[17px] font-bold text-gray-900 leading-tight">
              삼성전자
            </span>
            <span className="text-[11px] text-gray-500 font-medium">
              KOSPI · 005930
            </span>
          </div>
        }
        rightContent={
          <button className="w-10 h-10 flex items-center justify-end">
            <span
              className="bg-current"
              style={getIconStyle("/icons/header/heart.svg")}
            />
          </button>
        }
      />

      <main className="pb-24">
        <StockPriceSection />

        <ChartTabs value={chartType} onChange={setChartType} />

        <StockChart type={chartType} />

        <AiReportSummary onOpen={() => setReportOpen(true)} />

        <StockStats />
      </main>

      <TradeButtons />

      {reportOpen && <AiReportModal onClose={() => setReportOpen(false)} />}
    </div>
  );
};

export default StockHomePage;
