import StockSearchBar from "@/widgets/stock-search/StockSearchBar";
import { getIconStyle } from "@/widgets/header/getIconStyle";
import type { StockSearchResult } from "@/shared/api/stock";

type StockSearchModalProps = {
  open: boolean;
  onClose: () => void;
  onSelectStock: (stock: string | StockSearchResult) => void;
};

export default function StockSearchModal({
  open,
  onClose,
  onSelectStock,
}: StockSearchModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[130]">
      <button
        type="button"
        aria-label="검색 모달 닫기"
        onClick={onClose}
        className="absolute inset-0 bg-black/20"
      />

      <section
        role="dialog"
        aria-modal="true"
        className="absolute inset-x-4 top-[calc(env(safe-area-inset-top,0px)+60px)] mx-auto w-auto max-w-[460px] origin-top-right rounded-2xl border border-slate-200 bg-white shadow-[0_20px_48px_rgba(20,24,40,0.24)]"
        style={{ animation: "stock-search-pop 180ms ease-out" }}
      >
        <div className="flex items-center justify-between px-4 pb-3 pt-3">
          <h2 className="text-[17px] font-bold text-slate-900">종목 검색</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500"
            aria-label="닫기"
          >
            <span
              className="h-4 w-4 bg-current"
              style={getIconStyle("/icons/header/X.svg")}
            />
          </button>
        </div>

        <div className="pb-5">
          <StockSearchBar
            onSearch={(stock) => {
              onSelectStock(stock);
            }}
          />
        </div>
      </section>

      <style>{`
        @keyframes stock-search-pop {
          from {
            opacity: 0;
            transform: translateY(-8px) scale(0.96);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>
    </div>
  );
}
