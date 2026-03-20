import { useNavigate } from "react-router-dom";

type InvestPageTab = "watchlist" | "holdings" | "recent" | "balance";

type InvestTopTabsProps = {
  activeTab: InvestPageTab;
};

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export default function InvestTopTabs({ activeTab }: InvestTopTabsProps) {
  const navigate = useNavigate();

  return (
    <div className="flex w-full border-b border-slate-100 bg-white">
      <button
        type="button"
        onClick={() => navigate("/invest/favorites")}
        className={cx(
          "flex-1 border-b-[3px] pb-3 pt-4 text-xs font-bold text-center",
          activeTab === "watchlist"
            ? "border-primary text-primary"
            : "border-transparent text-slate-400",
        )}
      >
        관심종목
      </button>

      <button
        type="button"
        onClick={() => navigate("/invest/holdings")}
        className={cx(
          "flex-1 border-b-[3px] pb-3 pt-4 text-xs font-bold text-center",
          activeTab === "holdings"
            ? "border-primary text-primary"
            : "border-transparent text-slate-400",
        )}
      >
        보유종목
      </button>

      <button
        type="button"
        onClick={() => navigate("/invest/recent")}
        className={cx(
          "flex-1 border-b-[3px] pb-3 pt-4 text-xs font-bold text-center",
          activeTab === "recent"
            ? "border-primary text-primary"
            : "border-transparent text-slate-400",
        )}
      >
        최근조회
      </button>

      <button
        type="button"
        onClick={() => navigate("/invest/orders")}
        className="flex-1 border-b-[3px] border-transparent pb-3 pt-4 text-xs font-bold text-center text-slate-400"
      >
        주문내역
      </button>

      <button
        type="button"
        onClick={() => navigate("/invest/balance")}
        className={cx(
          "flex-1 border-b-[3px] pb-3 pt-4 text-xs font-bold text-center",
          activeTab === "balance"
            ? "border-primary text-primary"
            : "border-transparent text-slate-400",
        )}
      >
        잔고/손익
      </button>
    </div>
  );
}
