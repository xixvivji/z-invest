import { useEffect, useRef } from "react";
import { createChart, AreaSeries, type UTCTimestamp } from "lightweight-charts";

import type { ChartType } from "./ChartTabs";
import type { StockCandle } from "@/shared/api/stock";

interface StockChartProps {
  type: ChartType;
  candles?: StockCandle[];
}

export default function StockChart({ type, candles }: StockChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const isIntradayType = ["1min", "5min", "15min"].includes(type);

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

    // API에서 받은 캔들 데이터가 있으면 변환해서 사용
    if (candles && candles.length > 0) {
      series.setData(
        candles.map((c) => ({
          time: isIntradayType
            ? (Math.floor(new Date(c.timestamp).getTime() / 1000) as UTCTimestamp)
            : c.timestamp.split("T")[0],
          value: c.closePrice,
        })),
      );
    }

    return () => {
      chart.remove();
    };
  }, [candles, isIntradayType]);

  return (
    <div className="px-4">
      <div ref={chartRef} />
    </div>
  );
}
