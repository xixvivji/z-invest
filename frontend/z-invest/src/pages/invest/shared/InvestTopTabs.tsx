import { useNavigate } from "react-router-dom";

type InvestPageTab = "watchlist" | "holdings" | "recent";

type InvestTopTabsProps = {
  activeTab: InvestPageTab;
};

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export default function InvestTopTabs({ activeTab }: InvestTopTabsProps) {
  const navigate = useNavigate();

  return (
    <div className="hide-scrollbar flex gap-6 overflow-x-auto border-b border-slate-100 bg-white px-4">
      <button
        type="button"
        onClick={() => navigate("/invest/favorites")}
        className={cx(
          "whitespace-nowrap border-b-[3px] pb-3 pt-4 text-sm font-bold",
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
          "whitespace-nowrap border-b-[3px] pb-3 pt-4 text-sm font-bold",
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
          "whitespace-nowrap border-b-[3px] pb-3 pt-4 text-sm font-bold",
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
        className="whitespace-nowrap border-b-[3px] border-transparent pb-3 pt-4 text-sm font-bold text-slate-400"
      >
        주문내역
      </button>
    </div>
  );
}
