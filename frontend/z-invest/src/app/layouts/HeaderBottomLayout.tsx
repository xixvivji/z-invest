// headerbottomlayout

// GroupAccountHomePage, GroupAccountVotePage, GroupAccountVoteProgressPage, GroupAccountListPage
// GroupPortfolioPage
// HoldingsPage, FavoritesPage, RecentViewedPage, OrdersPage
// ProfileHomePage

import { Outlet, useLocation } from "react-router-dom";
import Header from "@/widgets/header/Header";
import BottomTab from "@/widgets/bottom-tab/BottomTab";

const HeaderBottomLayout = () => {
  const location = useLocation();
  const isInvestRoute = location.pathname.startsWith("/invest/");

  return (
    <div className="min-h-screen relative bg-transparent">
      {isInvestRoute ? null : <Header />}
      <main className={isInvestRoute ? "pb-32" : "pt-14 pb-32"}>
        <Outlet />
      </main>
      <BottomTab />
    </div>
  );
};

export default HeaderBottomLayout;
