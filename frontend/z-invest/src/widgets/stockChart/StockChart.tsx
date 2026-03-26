import { useEffect, useRef } from "react";
import {
  createChart,
  AreaSeries,
  isBusinessDay,
  isUTCTimestamp,
  type BusinessDay,
  type Time,
  type UTCTimestamp,
} from "lightweight-charts";

import type { ChartType } from "./ChartTabs";
import type { StockCandle } from "@/shared/api/stock";

interface StockChartProps {
  type: ChartType;
  candles?: StockCandle[];
}

const KST_TIME_ZONE = "Asia/Seoul";
const TIMESTAMP_PATTERN =
  /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2}))?)?$/;

const parseKstTimestamp = (timestamp: string): Date | null => {
  const match = TIMESTAMP_PATTERN.exec(timestamp.trim());

  if (!match) {
    return null;
  }

  const [, year, month, day, hour = "00", minute = "00", second = "00"] =
    match;
  const utcMillis = Date.UTC(
    Number(year),
    Number(month) - 1,
    Number(day),
    Number(hour) - 9,
    Number(minute),
    Number(second),
  );

  const date = new Date(utcMillis);
  return Number.isNaN(date.getTime()) ? null : date;
};

const formatTickLabel = (date: Date, type: ChartType) => {
  if (type === "1min" || type === "5min" || type === "15min") {
    return new Intl.DateTimeFormat("ko-KR", {
      timeZone: KST_TIME_ZONE,
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(date);
  }

  if (type === "week" || type === "month") {
    return new Intl.DateTimeFormat("ko-KR", {
      timeZone: KST_TIME_ZONE,
      year: "numeric",
      month: "short",
    }).format(date);
  }

  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: KST_TIME_ZONE,
    month: "numeric",
    day: "numeric",
  }).format(date);
};

const toChartDate = (time: Time): Date | null => {
  if (typeof time === "string") {
    const date = new Date(`${time}T00:00:00`);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  if (isUTCTimestamp(time)) {
    const date = new Date(time * 1000);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  if (isBusinessDay(time)) {
    const date = new Date(Date.UTC(time.year, time.month - 1, time.day, 12));
    return Number.isNaN(date.getTime()) ? null : date;
  }

  return null;
};

const toBusinessDay = (timestamp: string): BusinessDay | null => {
  const match = TIMESTAMP_PATTERN.exec(timestamp.trim());
  if (!match) {
    return null;
  }

  const [, year, month, day] = match;
  return {
    year: Number(year),
    month: Number(month),
    day: Number(day),
  };
};

const toTimeKey = (time: Time): string => {
  if (typeof time === "string") {
    return time;
  }

  if (isUTCTimestamp(time)) {
    return `ts:${time}`;
  }

  if (isBusinessDay(time)) {
    return `bd:${time.year}-${time.month}-${time.day}`;
  }

  return "unknown";
};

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
      timeScale: {
        timeVisible: isIntradayType,
        secondsVisible: false,
        tickMarkFormatter: (time: Time) => {
          const date = toChartDate(time);
          return date ? formatTickLabel(date, type) : "";
        },
      },
    });

    const series = chart.addSeries(AreaSeries, {
      lineColor: "#6366f1",
      topColor: "rgba(99,102,241,0.3)",
      bottomColor: "rgba(99,102,241,0.02)",
    });

    // API에서 받은 캔들 데이터가 있으면 변환해서 사용
    if (candles && candles.length > 0) {
      const rawData = candles
        .map((c) => {
          if (isIntradayType) {
            const date = parseKstTimestamp(c.timestamp);

            if (!date) {
              return null;
            }

            return {
              time: Math.floor(date.getTime() / 1000) as UTCTimestamp,
              value: c.closePrice,
            };
          }

          const businessDay = toBusinessDay(c.timestamp);

          if (!businessDay) {
            return null;
          }

          return {
            time: businessDay as Time,
            value: c.closePrice,
          };
        })
        .filter((item): item is { time: Time; value: number } => item !== null)
        .sort((a, b) => {
          const left = toChartDate(a.time)?.getTime() ?? 0;
          const right = toChartDate(b.time)?.getTime() ?? 0;
          return left - right;
        });

      const uniqueChartData = rawData.filter((item, index, array) => {
        if (index === 0) return true;
        return toTimeKey(item.time) !== toTimeKey(array[index - 1].time);
      });

      series.setData(uniqueChartData);
    }

    return () => {
      chart.remove();
    };
  }, [candles, isIntradayType, type]);

  return (
    <div className="px-4">
      <div ref={chartRef} />
    </div>
  );
}
