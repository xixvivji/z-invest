import { Link } from "react-router-dom";

export default function TradeButtons() {
  return (
    <div className="fixed bottom-4 left-0 right-0 max-w-[360px] mx-auto px-4 flex gap-3">
      <Link
        to="/stock/sell"
        className="flex-[0.8] py-3.5 rounded-full bg-gray-200 text-blue-600 font-semibold text-center"
      >
        매도
      </Link>

      <Link
        to="/stock/buy"
        className="flex-[1.2] py-3.5 rounded-full bg-red-500 text-white font-semibold shadow-lg text-center"
      >
        매수하기
      </Link>
    </div>
  );
}
