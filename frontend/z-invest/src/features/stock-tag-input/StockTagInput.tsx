import { useState } from "react";
import searchIcon from "@/shared/assets/icons/search.svg";
import Input from "@/shared/ui/input/Input";

interface Stock {
  code: string;
  name: string;
}

const mockStocks: Stock[] = [
  { code: "005930", name: "삼성전자" },
  { code: "006400", name: "삼성SDI" },
  { code: "207940", name: "삼성바이오로직스" },
  { code: "009150", name: "삼성전기" },
  { code: "AAPL", name: "애플" },
  { code: "TSLA", name: "테슬라" },
  { code: "NVDA", name: "엔비디아" },
];

const StockTagInput = () => {
  const [query, setQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<Stock | null>(null);

  const [recentTags, setRecentTags] = useState<Stock[]>([
    { code: "AAPL", name: "애플" },
    { code: "TSLA", name: "테슬라" },
  ]);

  const filteredStocks = mockStocks.filter(
    (stock) => stock.name.includes(query) || stock.code.includes(query),
  );

  const handleSelect = (stock: Stock) => {
    setSelectedTag(stock);
    setQuery("");

    if (!recentTags.find((s) => s.code === stock.code)) {
      setRecentTags((prev) => [stock, ...prev].slice(0, 5));
    }
  };

  const removeTag = () => {
    setSelectedTag(null);
  };

  const removeRecent = (code: string) => {
    setRecentTags((prev) => prev.filter((s) => s.code !== code));
  };

  return (
    <section className="space-y-3">
      <h2 className="text-sm font-semibold text-gray-800">종목 태그</h2>

      {/* 검색 input */}
      {!selectedTag && (
        <div className="relative">
          <img
            src={searchIcon}
            alt="search"
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 opacity-60"
          />

          <Input
            placeholder="종목명 또는 코드 검색"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />

          {query && (
            <div className="absolute top-full mt-1 w-full bg-white border rounded-lg shadow z-10 overflow-hidden">
              {filteredStocks.length > 0 ? (
                filteredStocks.map((stock) => (
                  <button
                    key={stock.code}
                    onClick={() => handleSelect(stock)}
                    className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b last:border-none"
                  >
                    <p className="text-sm font-medium text-gray-900">
                      {stock.name}
                    </p>

                    <p className="text-xs text-gray-400">{stock.code}</p>
                  </button>
                ))
              ) : (
                <p className="px-4 py-3 text-sm text-gray-400">
                  검색 결과 없음
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* 선택된 태그 */}
      {selectedTag && (
        <div className="flex">
          <div className="flex items-center gap-2 bg-primary/10 text-primary px-3 py-1.5 rounded-full text-sm">
            <span className="font-medium">{selectedTag.name}</span>

            <span className="text-xs opacity-70">{selectedTag.code}</span>

            <button onClick={removeTag} className="text-xs ml-1">
              ✕
            </button>
          </div>
        </div>
      )}

      {/* 최근 검색 */}
      {!selectedTag && recentTags.length > 0 && (
        <div className="space-y-2">
          {/* <p className="text-xs text-gray-400">최근 검색</p> */}

          <div className="flex flex-wrap gap-2">
            {recentTags.map((stock) => (
              <div
                key={stock.code}
                className="flex items-center gap-3 bg-primary-4/50 border border-primary-4 px-3 py-1 rounded-full text-sm text-primary"
              >
                <button onClick={() => handleSelect(stock)}>
                  {stock.name}
                </button>

                <button
                  onClick={() => removeRecent(stock.code)}
                  className="text-xs text-primary"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

export default StockTagInput;
