import { Link } from "react-router-dom";

export default function TradeButtons() {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-[100] pb-[env(safe-area-inset-bottom,0px)]">
      <div className="w-full rounded-t-[24px] border-t border-gray-200/60 bg-white/80 backdrop-blur-md shadow-[0_-8px_24px_rgba(0,0,0,0.06)]">
        <div className="mx-auto flex h-[72px] max-w-[360px] items-center gap-3 px-4">
          <Link
            to="/stock/sell"
            className="flex-[0.8] rounded-full bg-gray-200 py-3.5 text-center font-semibold text-blue-600"
          >
            매도
          </Link>

          <Link
            to="/stock/buy"
            className="flex-[1.2] rounded-full bg-red-500 py-3.5 text-center font-semibold text-white shadow-lg"
          >
            매수하기
          </Link>
        </div>
      </div>
    </div>
  );
}
