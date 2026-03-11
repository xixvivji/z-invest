export default function StockStats() {
  return (
    <section className="grid grid-cols-3 gap-3 px-4 mt-6">
      <div className="bg-white border  rounded-xl shadow-sm p-3 text-center">
        <div className="text-xs text-gray-400">시가총액</div>
        <div className="font-semibold">1,032조원</div>
      </div>

      <div className="bg-white border rounded-xl shadow-sm p-3 text-center">
        <div className="text-xs text-gray-400">PER</div>
        <div className="font-semibold">68.4배</div>
      </div>

      <div className="bg-white border rounded-xl shadow-sm p-3 text-center">
        <div className="text-xs text-gray-400">PBR</div>
        <div className="font-semibold">14.2배</div>
      </div>
    </section>
  );
}
