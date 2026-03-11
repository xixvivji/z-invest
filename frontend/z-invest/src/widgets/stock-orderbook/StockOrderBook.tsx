import { samsungOrderBookMock } from "@/entities/stock/model/orderbook.mock";
import highIcon from "@/shared/assets/icons/high.svg";
import lowIcon from "@/shared/assets/icons/low.svg";
import startIcon from "@/shared/assets/icons/start.svg";

const FILL_PIXEL_PER_100_QTY = 1;

interface StockOrderBookProps {
  onSelectPrice?: (price: number) => void;
}

export default function StockOrderBook({ onSelectPrice }: StockOrderBookProps) {
  return (
    <section>
      <div className="space-y-1 pb-2">
        <PriceCell
          key="upper-limit"
          price={330000}
          quantity={0}
          currentPrice={samsungOrderBookMock.currentPrice}
          tone="ask"
          rightLabel="상한가"
          rightLabelClass="text-red-600"
          onClickPrice={onSelectPrice}
        />

        {samsungOrderBookMock.asks
          .filter((item) => item.price !== 325100)
          .map((item) => (
            <PriceCell
              key={`ask-${item.price}`}
              price={item.price}
              quantity={item.quantity}
              currentPrice={samsungOrderBookMock.currentPrice}
              tone="ask"
              markerIcon={
                item.price === 325300
                  ? startIcon
                  : item.price === 325800
                    ? highIcon
                    : undefined
              }
              onClickPrice={onSelectPrice}
            />
          ))}
      </div>

      <div className="my-2 py-2 text-center text-[20px] font-bold text-[#202533]">
        {samsungOrderBookMock.currentPrice.toLocaleString()}
      </div>

      <div className="space-y-1">
        {samsungOrderBookMock.bids.map((item) => (
          <PriceCell
            key={`bid-${item.price}`}
            price={item.price}
            quantity={item.quantity}
            currentPrice={samsungOrderBookMock.currentPrice}
            tone="bid"
            markerIcon={item.price === 324200 ? lowIcon : undefined}
            onClickPrice={onSelectPrice}
          />
        ))}

        <PriceCell
          key="lower-limit"
          price={320000}
          quantity={0}
          currentPrice={samsungOrderBookMock.currentPrice}
          tone="bid"
          rightLabel="하한가"
          rightLabelClass="text-blue-600"
          onClickPrice={onSelectPrice}
        />
      </div>
    </section>
  );
}

function PriceCell({
  price,
  quantity,
  currentPrice,
  tone,
  rightLabel,
  rightLabelClass,
  markerIcon,
  onClickPrice,
}: {
  price: number;
  quantity: number;
  currentPrice: number;
  tone: "ask" | "bid";
  rightLabel?: string;
  rightLabelClass?: string;
  markerIcon?: string;
  onClickPrice?: (price: number) => void;
}) {
  const isAsk = tone === "ask";
  const fillWidthPx = (quantity / 100) * FILL_PIXEL_PER_100_QTY;
  const diffPercent = ((price - currentPrice) / currentPrice) * 100;
  const diffLabel = `${diffPercent > 0 ? "+" : ""}${diffPercent.toFixed(2)}%`;
  const priceToneClass =
    diffPercent > 0
      ? "text-red-600"
      : diffPercent < 0
        ? "text-blue-600"
        : "text-gray-600";

  return (
    <button
      type="button"
      onClick={() => onClickPrice?.(price)}
      className="relative w-full overflow-hidden rounded-sm px-2 py-1 text-left"
    >
      <div
        className={`absolute inset-y-0 right-0 ${isAsk ? "bg-blue-100" : "bg-red-100"}`}
        style={{ width: `${fillWidthPx}px` }}
      />

      <div className="relative flex flex-col pl-5">
        {markerIcon && (
          <img
            src={markerIcon}
            alt=""
            className="absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2"
          />
        )}

        <div className="flex items-center justify-between">
          <div className="flex flex-col items-start">
            <span className={`text-xs font-semibold ${priceToneClass}`}>
              {price.toLocaleString()}
            </span>
            <span className={`text-[10px] leading-tight ${priceToneClass}`}>
              {diffLabel}
            </span>
          </div>
          {rightLabel ? (
            <span
              className={`text-[11px] font-semibold ${rightLabelClass ?? "text-gray-500"}`}
            >
              {rightLabel}
            </span>
          ) : (
            <span className="text-[11px] text-gray-500">
              {quantity.toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}
