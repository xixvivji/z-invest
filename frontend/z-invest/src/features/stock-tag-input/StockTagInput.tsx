import { useState, useEffect } from "react";
import searchIcon from "@/shared/assets/icons/search.svg";
import Input from "@/shared/ui/input/Input";
import { searchStocks } from "@/shared/api/stock";
import type { StockTag } from "@/pages/feed/upload/FeedUploadPage";

interface Props {
  selectedTag: StockTag | null;
  onTagChange: (tag: StockTag | null) => void;
}

const StockTagInput = ({ selectedTag, onTagChange }: Props) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<StockTag[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await searchStocks(query);
        setResults(
          data.map((s) => ({ code: s.code, name: s.name, market: s.market })),
        );
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSelect = (stock: StockTag) => {
    onTagChange(stock);
    setQuery("");
    setResults([]);
  };

  return (
    <section className="space-y-3">
      <h2 className="text-sm font-semibold text-gray-800">종목 태그</h2>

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
            <div className="absolute top-full mt-1 w-full bg-white border rounded-lg shadow z-10 overflow-y-auto max-h-[220px]">
              {loading ? (
                <p className="px-4 py-3 text-sm text-gray-400">검색 중...</p>
              ) : results.length > 0 ? (
                results.map((stock) => (
                  <button
                    key={stock.code}
                    onClick={() => handleSelect(stock)}
                    className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b last:border-none"
                  >
                    <p className="text-sm font-medium text-gray-900">
                      {stock.name}
                    </p>
                    <p className="text-xs text-gray-400">
                      {stock.code} · {stock.market}
                    </p>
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

      {selectedTag && (
        <div className="flex">
          <div className="flex items-center gap-2 bg-primary/10 text-primary px-3 py-1.5 rounded-full text-sm">
            <span className="font-medium">{selectedTag.name}</span>
            <span className="text-xs opacity-70">
              {selectedTag.code} · {selectedTag.market}
            </span>
            <button onClick={() => onTagChange(null)} className="text-xs ml-1">
              ✕
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

export default StockTagInput;
