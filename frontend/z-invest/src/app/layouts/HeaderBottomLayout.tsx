// headerbottomlayout

// GroupAccountHomePage, GroupAccountVotePage, GroupAccountVoteProgressPage, GroupAccountListPage
// GroupPortfolioPage
// HoldingsPage, FavoritesPage, RecentViewedPage, OrdersPage
// ProfileHomePage

import { Outlet } from "react-router-dom";
import Header from "@/widgets/header/Header";
import BottomTab from "@/widgets/bottom-tab/BottomTab";

const HeaderBottomLayout = () => {
  return (
    <div className="min-h-screen relative bg-transparent">
      <Header />
      <main className="pt-14 pb-32">
        <Outlet />
      </main>
      <BottomTab />
    </div>
  );
};

export default HeaderBottomLayout;
