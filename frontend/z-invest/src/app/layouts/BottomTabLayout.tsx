// bottomtablayout

// FeedHomePage
// PortfolioHomePage

import { Outlet, useLocation } from "react-router-dom";
import BottomTab from "@/widgets/bottom-tab/BottomTab";

const BottomTabLayout = () => {
  const { pathname } = useLocation();
  const contentPaddingBottom =
    pathname === "/portfolio" || pathname === "/feed" ? 0 : 112;

  return (
    <>
      <main style={{ paddingBottom: contentPaddingBottom }}>
        <div className="mx-auto max-w-[480px]">
          <Outlet />
        </div>
      </main>
      <BottomTab />
    </>
  );
};

export default BottomTabLayout;
