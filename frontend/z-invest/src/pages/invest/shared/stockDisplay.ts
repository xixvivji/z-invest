export type StockChangeDirection = "UP" | "DOWN" | "EVEN" | string;

export const formatStockPriceLabel = (price?: number | null) => {
  if (typeof price !== "number" || Number.isNaN(price)) {
    return "-";
  }

  return `${price.toLocaleString()}원`;
};

export const normalizeChangeRate = (changeRate: number) =>
  Math.abs(changeRate) <= 1 ? changeRate : changeRate;

export const formatChangeRateLabel = (
  changeRate: number,
  changeDirection: StockChangeDirection,
) => {
  const normalizedRate = normalizeChangeRate(changeRate);
  const absRate = Math.abs(normalizedRate).toFixed(2);

  if (changeDirection === "UP") return `+${absRate}%`;
  if (changeDirection === "DOWN") return `-${absRate}%`;
  return `${absRate}%`;
};

export const getChangeRateTextClass = (
  changeDirection: StockChangeDirection,
) => {
  if (changeDirection === "UP") return "text-red-500";
  if (changeDirection === "DOWN") return "text-blue-500";
  return "text-slate-900";
};
