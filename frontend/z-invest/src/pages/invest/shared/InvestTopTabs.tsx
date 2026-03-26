import { useNavigate } from "react-router-dom";

type InvestPageTab =
  | "watchlist"
  | "holdings"
  | "recent"
  | "orders"
  | "balance";

type InvestTopTabsProps = {
  activeTab: InvestPageTab;
  backgroundClassName?: string;
  borderClassName?: string;
  activeClassName?: string;
  inactiveClassName?: string;
};

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export default function InvestTopTabs({
  activeTab,
  backgroundClassName = "bg-white",
  borderClassName = "border-slate-100",
  activeClassName = "border-primary text-primary",
  inactiveClassName = "border-transparent text-slate-400",
}: InvestTopTabsProps) {
  const navigate = useNavigate();

  return (
    <div
      className={cx("flex w-full border-b", borderClassName, backgroundClassName)}
    >
      <button
        type="button"
        onClick={() => navigate("/invest/favorites")}
        className={cx(
          "flex-1 border-b-[3px] pb-3 pt-4 text-center text-xs font-bold",
          activeTab === "watchlist" ? activeClassName : inactiveClassName,
        )}
      >
        관심종목
      </button>

      <button
        type="button"
        onClick={() => navigate("/invest/holdings")}
        className={cx(
          "flex-1 border-b-[3px] pb-3 pt-4 text-center text-xs font-bold",
          activeTab === "holdings" ? activeClassName : inactiveClassName,
        )}
      >
        보유종목
      </button>

      <button
        type="button"
        onClick={() => navigate("/invest/recent")}
        className={cx(
          "flex-1 border-b-[3px] pb-3 pt-4 text-center text-xs font-bold",
          activeTab === "recent" ? activeClassName : inactiveClassName,
        )}
      >
        최근조회
      </button>

      <button
        type="button"
        onClick={() => navigate("/invest/orders")}
        className={cx(
          "flex-1 border-b-[3px] pb-3 pt-4 text-center text-xs font-bold",
          activeTab === "orders" ? activeClassName : inactiveClassName,
        )}
      >
        주문내역
      </button>

      <button
        type="button"
        onClick={() => navigate("/invest/balance")}
        className={cx(
          "flex-1 border-b-[3px] pb-3 pt-4 text-center text-xs font-bold",
          activeTab === "balance" ? activeClassName : inactiveClassName,
        )}
      >
        잔고/손익
      </button>
    </div>
  );
}
