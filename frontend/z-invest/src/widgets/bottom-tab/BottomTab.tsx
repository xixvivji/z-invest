import type { CSSProperties } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";

type TabItem = {
  label: string;
  to: string;
  matchPrefix: string;
  iconSrc: string;
  preserveOriginalColor?: boolean;
};

const TABS: TabItem[] = [
  {
    label: "모임 투자",
    to: "/group-account",
    matchPrefix: "/group-account",
    iconSrc: "/icons/bottom-nav/groups.svg",
  },
  {
    label: "투자",
    to: "/invest/holdings",
    matchPrefix: "/invest",
    iconSrc: "/icons/bottom-nav/invest.svg",
  },
  {
    label: "피드",
    to: "/feed",
    matchPrefix: "/feed",
    iconSrc: "/icons/bottom-nav/home.svg",
    preserveOriginalColor: true,
  },

  {
    label: "포트폴리오",
    to: "/portfolio",
    matchPrefix: "/portfolio",
    iconSrc: "/icons/bottom-nav/portfolio.svg",
  },
  {
    label: "프로필",
    to: "/profile",
    matchPrefix: "/profile",
    iconSrc: "/icons/bottom-nav/profile.svg",
  },
];

const renderTab = (
  tab: TabItem,
  pathname: string,
  iconMaskStyle: (src: string) => CSSProperties,
) => {
  const isActive = pathname.startsWith(tab.matchPrefix);
  return (
    <li key={tab.to} className="flex-1">
      <NavLink
        to={tab.to}
        className={`flex flex-col items-center justify-center gap-1 no-underline transition-all duration-200 ${
          isActive
            ? "scale-105 text-primary"
            : "text-gray-400 hover:text-gray-500"
        }`}
      >
        {tab.preserveOriginalColor ? (
          <img
            src={tab.iconSrc}
            alt=""
            aria-hidden="true"
            className={`h-5 w-5 object-contain transition-opacity ${
              isActive ? "opacity-100" : "opacity-70"
            }`}
          />
        ) : (
          <span
            aria-hidden="true"
            className="h-5 w-5 bg-current transition-colors"
            style={iconMaskStyle(tab.iconSrc)}
          />
        )}
        <span
          className={`text-[11px] leading-none ${
            isActive ? "font-bold" : "font-medium"
          }`}
        >
          {tab.label}
        </span>
      </NavLink>
    </li>
  );
};

export const BottomTab = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const iconMaskStyle = (src: string): CSSProperties => ({
    WebkitMaskImage: `url(${src})`,
    maskImage: `url(${src})`,
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
    WebkitMaskSize: "contain",
    maskSize: "contain",
    WebkitMaskPosition: "center",
    maskPosition: "center",
  });

  return (
    <nav
      aria-label="하단 네비게이션"
      className="fixed bottom-0 left-0 right-0 z-[100] pb-[env(safe-area-inset-bottom,0px)]"
    >
      <div className="w-full rounded-t-[24px] border-t border-gray-200/60 bg-white/80 shadow-[0_-8px_24px_rgba(0,0,0,0.06)] backdrop-blur-md">
        <ul className="m-0 flex h-[72px] list-none items-center justify-around px-2 relative">
          {/* 피드(홈) 탭은 /feed 경로에서 숨김, 투자탭은 항상 보임 */}
          {(() => {
            if (pathname.startsWith("/feed")) {
              // 피드 탭만 제외, 투자탭 오른쪽에 +버튼
              const tabsToShow = TABS.filter((tab) => tab.to !== "/feed");
              const investIdx = tabsToShow.findIndex(
                (tab) => tab.to === "/invest/holdings",
              );
              return [
                ...tabsToShow
                  .slice(0, investIdx + 1)
                  .map((tab) => renderTab(tab, pathname, iconMaskStyle)),
                <li
                  key="fab-upload"
                  className="flex-1 flex justify-center relative"
                >
                  <button
                    type="button"
                    onClick={() => navigate("/feed/upload")}
                    className="flex items-center justify-center rounded-full bg-primary/90 shadow-lg w-16 h-16  -mt-8"
                    style={{
                      boxShadow: "0 4px 16px rgba(125, 123, 239, 0.25)",
                    }}
                    aria-label="숏폼 업로드"
                  >
                    <span
                      className="w-10 h-10 text-white"
                      style={{ display: "inline-block" }}
                    >
                      <img
                        src="/icons/bottom-nav/plus-fab.svg"
                        alt="업로드"
                        className="w-full h-full"
                      />
                    </span>
                  </button>
                </li>,
                ...tabsToShow
                  .slice(investIdx + 1)
                  .map((tab) => renderTab(tab, pathname, iconMaskStyle)),
              ];
            }
            // 피드 아닐 때는 모든 탭(피드 포함) 렌더
            return TABS.map((tab) => renderTab(tab, pathname, iconMaskStyle));
          })()}
        </ul>
      </div>
    </nav>
  );
};

export default BottomTab;
