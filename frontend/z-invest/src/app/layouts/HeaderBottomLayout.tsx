// headerbottomlayout

// GroupAccountHomePage, GroupAccountVotePage, GroupAccountVoteProgressPage, GroupAccountListPage
// GroupPortfolioPage
// HoldingsPage, FavoritesPage, RecentViewedPage, OrdersPage
// ProfileHomePage

import { Outlet } from "react-router-dom";
//import Navbar from "@/widgets/navbar/Navbar";
//import BottomTab from "@/widgets/bottom-tab/BottomTab";

const HeaderBottomLayout = () => {
  return (
    <>
      {/* <Navbar /> */}
      <main>
        <Outlet />
      </main>
      {/* <BottomTab /> */}
    </>
  );
};

export default HeaderBottomLayout;
