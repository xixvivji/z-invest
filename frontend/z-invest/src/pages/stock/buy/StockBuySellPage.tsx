import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import type { TradeMode } from "@/entities/stock/model/orderbook.mock";
import { Header } from "@/widgets/header/Header";
import { getIconStyle } from "@/widgets/header/getIconStyle";
import StockPriceSection from "@/widgets/stockPrice/StockPriceSetion";
import OrderModeTabs from "@/widgets/stock-order-form/OrderModeTabs";
import StockOrderBook from "@/widgets/stock-orderbook/StockOrderBook";
import StockOrderForm from "@/widgets/stock-order-form/StockOrderForm";
import BuySubmitBar from "@/features/tradeStock/BuySubmitBar";
import AiTradeDecisionModal from "@/widgets/aiReport/AiTradeDecisionModal";

const StockBuySellPage = () => {
  const { pathname } = useLocation();
  const pathMode: TradeMode = pathname.endsWith("/sell") ? "sell" : "buy";

  const [mode, setMode] = useState<TradeMode>(pathMode);
  const [buyPrice, setBuyPrice] = useState("325000");
  const [isTradeReportOpen, setIsTradeReportOpen] = useState(false);

  useEffect(() => {
    setMode(pathMode);
  }, [pathMode]);

  return (
    <div className="min-h-screen bg-white">
      {/* 상단바 설정 */}
      <Header
        backgroundClass="bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/65"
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
          <button
            onClick={() => console.log("검색 클릭")}
            className="w-10 h-10 flex items-center justify-end text-gray-800 active:opacity-50"
          >
            <span
              className="bg-current"
              style={getIconStyle("/icons/header/heart.svg")}
            />
          </button>
        }
      />

      <main className="mx-auto flex h-screen w-full max-w-[360px] flex-col overflow-hidden bg-white pt-14">
        <section className="shrink-0">
          <StockPriceSection />
          <OrderModeTabs mode={mode} onChange={setMode} />
        </section>

        <section
          className="flex min-h-0 flex-1 border-t-4"
          style={{ borderTopColor: mode === "buy" ? "#d6524a" : "#3f35e5" }}
        >
          <div className="w-[150px] shrink-0 overflow-y-auto border-r border-[#e4e6ec] px-2 py-2">
            <StockOrderBook
              onSelectPrice={(price) => setBuyPrice(String(price))}
            />
          </div>

          <div className="flex min-h-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 overflow-hidden px-3 py-2">
              <StockOrderForm
                mode={mode}
                buyPrice={buyPrice}
                onBuyPriceChange={setBuyPrice}
              />
            </div>
            <div className="shrink-0 px-3 pb-4 pt-2">
              <BuySubmitBar
                mode={mode}
                onClick={() => setIsTradeReportOpen(true)}
              />
            </div>
          </div>
        </section>
      </main>

      {isTradeReportOpen && (
        <AiTradeDecisionModal
          mode={mode}
          onClose={() => setIsTradeReportOpen(false)}
        />
      )}
    </div>
  );
};

export default StockBuySellPage;
