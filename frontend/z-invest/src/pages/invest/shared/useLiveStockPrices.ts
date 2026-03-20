import { useEffect, useState } from "react";
import { getStockPrice, type StockPrice } from "@/shared/api/stock";

type LiveStockPriceMap = Record<string, StockPrice>;

const DEFAULT_INTERVAL_MS = 5000;

export function useLiveStockPrices(
  stockCodes: string[],
  intervalMs: number = DEFAULT_INTERVAL_MS,
) {
  const uniqueCodesKey = Array.from(
    new Set(stockCodes.map((code) => code.trim()).filter(Boolean)),
  ).join(",");
  const [priceMap, setPriceMap] = useState<LiveStockPriceMap>({});

  useEffect(() => {
    let isMounted = true;
    const uniqueCodes = uniqueCodesKey ? uniqueCodesKey.split(",") : [];

    const fetchPrices = async () => {
      if (uniqueCodes.length === 0) {
        if (isMounted) {
          setPriceMap({});
        }
        return;
      }

      const results = await Promise.allSettled(
        uniqueCodes.map(async (code) => ({
          code,
          price: await getStockPrice(code),
        })),
      );

      if (!isMounted) return;

      setPriceMap((previous) => {
        const next: LiveStockPriceMap = {};

        uniqueCodes.forEach((code) => {
          if (previous[code]) {
            next[code] = previous[code];
          }
        });

        results.forEach((result) => {
          if (result.status !== "fulfilled") return;
          next[result.value.code] = result.value.price;
        });

        return next;
      });
    };

    const timeoutId = window.setTimeout(() => {
      void fetchPrices();
    }, 0);
    const intervalId = window.setInterval(() => {
      void fetchPrices();
    }, intervalMs);

    const handleFocus = () => {
      void fetchPrices();
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void fetchPrices();
      }
    };

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      isMounted = false;
      window.clearTimeout(timeoutId);
      window.clearInterval(intervalId);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [intervalMs, uniqueCodesKey]);

  return priceMap;
}
