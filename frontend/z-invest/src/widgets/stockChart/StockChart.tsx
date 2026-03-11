import { useEffect, useRef } from "react";
import { createChart, AreaSeries } from "lightweight-charts";
import type { ChartType } from "./ChartTabs";

interface StockChartProps {
  type: ChartType;
}

const chartData: Record<ChartType, { time: string; value: number }[]> = {
  day: [
    { time: "2026-03-06", value: 210000 },
    { time: "2026-03-07", value: 208000 },
    { time: "2026-03-08", value: 205000 },
    { time: "2026-03-09", value: 202000 },
    { time: "2026-03-10", value: 198000 },
    { time: "2026-03-11", value: 193600 },
  ],

  week: [
    { time: "2026-02-11", value: 220000 },
    { time: "2026-02-18", value: 215000 },
    { time: "2026-02-25", value: 210000 },
    { time: "2026-03-04", value: 205000 },
    { time: "2026-03-11", value: 193600 },
  ],

  month: [
    { time: "2025-12-11", value: 230000 },
    { time: "2026-01-11", value: 220000 },
    { time: "2026-02-11", value: 210000 },
    { time: "2026-03-11", value: 193600 },
  ],

  "3month": [
    { time: "2025-09-11", value: 245000 },
    { time: "2025-12-11", value: 225000 },
    { time: "2026-03-11", value: 193600 },
  ],

  year: [
    { time: "2023-03-11", value: 180000 },
    { time: "2024-03-11", value: 205000 },
    { time: "2025-03-11", value: 220000 },
    { time: "2026-03-11", value: 193600 },
  ],
};

export default function StockChart({ type }: StockChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!chartRef.current) return;

    const chart = createChart(chartRef.current, {
      width: chartRef.current.clientWidth,
      height: 220,

      layout: {
        background: { color: "#fff" },
        textColor: "#999",
      },

      grid: {
        vertLines: { color: "#eee" },
        horzLines: { color: "#eee" },
      },
    });

    const series = chart.addSeries(AreaSeries, {
      lineColor: "#6366f1",
      topColor: "rgba(99,102,241,0.3)",
      bottomColor: "rgba(99,102,241,0.02)",
    });

    series.setData(chartData[type]);

    return () => {
      chart.remove();
    };
  }, [type]);

  return (
    <div className="px-4">
      <div ref={chartRef} />
    </div>
  );
}
