// bottomtablayout

// FeedHomePage
// PortfolioHomePage

import { Outlet } from "react-router-dom";
import BottomTab from "@/widgets/bottom-tab/BottomTab";

const BottomTabLayout = () => {
  return (
    <>
      <main style={{ paddingBottom: 112 }}>
        <Outlet />
      </main>
      <BottomTab />
    </>
  );
};

export default BottomTabLayout;
