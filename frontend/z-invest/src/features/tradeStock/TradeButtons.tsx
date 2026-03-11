export default function TradeButtons() {
  return (
    <div className="fixed bottom-4 left-0 right-0 max-w-[360px] mx-auto px-4 flex gap-3">
      <button className="flex-[0.8] py-3.5 rounded-full bg-gray-200 text-blue-600 font-semibold">
        매도
      </button>

      <button className="flex-[1.2] py-3.5 rounded-full bg-red-500 text-white font-semibold shadow-lg">
        매수하기
      </button>
    </div>
  );
}
