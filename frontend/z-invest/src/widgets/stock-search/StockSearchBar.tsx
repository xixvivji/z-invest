import { useState, useEffect } from "react";
import SearchIcon from "@/shared/assets/icons/search.svg";
import { searchStocks } from "@/shared/api/stock";
import type { StockSearchResult } from "@/shared/api/stock";

interface Props {
  onSearch: (stock: string | StockSearchResult) => void;
}

export default function StockSearchBar({ onSearch }: Props) {
  const [query, setQuery] = useState("");
  const [selectedStock, setSelectedStock] = useState<string | null>(null);
  const [recent, setRecent] = useState<string[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [results, setResults] = useState<StockSearchResult[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    let isMounted = true;
    if (!query) {
      // 동기 setState 경고 방지: 마이크로태스크로 미룸
      Promise.resolve().then(() => {
        if (isMounted) setResults([]);
      });
      return;
    }
    // setSearching(true)도 비동기로 실행
    Promise.resolve().then(() => {
      if (isMounted) setSearching(true);
    });
    const timeout = setTimeout(() => {
      searchStocks(query)
        .then((data) => {
          if (isMounted) setResults(data);
        })
        .finally(() => {
          if (isMounted) setSearching(false);
        });
    }, 200);
    return () => {
      isMounted = false;
      clearTimeout(timeout);
    };
  }, [query]);

  const handleSearch = (stock: string | StockSearchResult) => {
    const display = typeof stock === "string" ? stock : stock.name;
    setSelectedStock(display);
    setQuery("");
    setRecent((prev) =>
      [display, ...prev.filter((r) => r !== display)].slice(0, 5),
    );
    onSearch(stock);
    setShowDropdown(false);
  };

  const removeRecent = (stock: string) => {
    setRecent((prev) => prev.filter((r) => r !== stock));
  };

  const handleFocus = () => {
    setSelectedStock(null);
    setShowDropdown(true);
  };

  const highlightText = (text: string) => {
    if (!query) return text;

    const index = text.indexOf(query);
    if (index === -1) return text;

    return (
      <>
        {text.slice(0, index)}
        <span className="font-semibold text-black">
          {text.slice(index, index + query.length)}
        </span>
        {text.slice(index + query.length)}
      </>
    );
  };

  return (
    <div className="px-4">
      {/* 검색창 */}
      <div className="relative">
        <img
          src={SearchIcon}
          alt="search"
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
        />

        <input
          placeholder="종목 검색"
          value={selectedStock ?? query}
          onFocus={handleFocus}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelectedStock(null);
            setShowDropdown(true);
          }}
          className="w-full bg-gray-100 rounded-full py-2 pl-10 pr-4 text-sm outline-none"
        />
      </div>

      {/* 자동완성 */}
      {showDropdown && query && (
        <div className="bg-white shadow rounded-xl mt-2 overflow-hidden">
          {searching ? (
            <div className="px-4 py-3 text-sm text-gray-400 text-center">
              검색 중...
            </div>
          ) : results.length > 0 ? (
            results.map((s) => (
              <div
                key={s.code}
                onClick={() => handleSearch(s)}
                className="px-4 py-2 hover:bg-gray-100 text-sm cursor-pointer"
              >
                {highlightText(s.code)} · {highlightText(s.name)}
              </div>
            ))
          ) : (
            <div className="px-4 py-3 text-sm text-gray-400 text-center">
              검색 결과가 없습니다
            </div>
          )}
        </div>
      )}
      {/* 최근 검색 */}
      {!query && !selectedStock && recent.length > 0 && (
        <div className="mt-4">
          <p className="text-xs text-gray-400 mb-2">최근 검색</p>

          <div className="flex flex-wrap gap-2">
            {recent.map((r) => (
              <div
                key={r}
                onClick={() => handleSearch(r)}
                className="flex items-center gap-1 bg-gray-100 px-3 py-1 rounded-full text-xs cursor-pointer"
              >
                <span>{r}</span>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeRecent(r);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          {/* 구분선 */}
          <div className="border-t border-gray-200 mt-4"></div>
        </div>
      )}
    </div>
  );
}
