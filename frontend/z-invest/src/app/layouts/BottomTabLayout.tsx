// bottomtablayout

// FeedHomePage
// PortfolioHomePage

import { Outlet } from "react-router-dom";
//import BottomTab from "@/widgets/bottom-tab/BottomTab";

const BottomTabLayou = () => {
  return (
    <>
      <main>
        <Outlet />
      </main>
      {/* <BottomTab /> */}
    </>
  );
};

export default BottomTabLayou;
