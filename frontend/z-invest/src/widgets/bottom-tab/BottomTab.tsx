import type { CSSProperties } from "react";
import { NavLink, useLocation } from "react-router-dom";

type TabItem = {
  label: string;
  to: string;
  matchPrefix: string;
  iconSrc: string;
};

const TABS: TabItem[] = [
  {
    label: "피드",
    to: "/feed",
    matchPrefix: "/feed",
    iconSrc: "/icons/bottom-nav/home.svg",
  },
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

export const BottomTab = () => {
  const { pathname } = useLocation();

  /**
   * 아이콘 파일을 배경 마스크로 사용하여
   * CSS 'color' (text-primary 등) 속성이 아이콘 색상이 되도록 만드는 스타일입니다.
   */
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
      <div className="w-full bg-white/80 backdrop-blur-md rounded-t-[24px] border-t border-gray-200/60 shadow-[0_-8px_24px_rgba(0,0,0,0.06)]">
        <ul className="flex items-center justify-around h-[72px] px-2 m-0 list-none">
          {TABS.map((tab) => {
            const isActive = pathname.startsWith(tab.matchPrefix);

            return (
              <li key={tab.to} className="flex-1">
                <NavLink
                  to={tab.to}
                  className={`flex flex-col items-center justify-center gap-1 no-underline transition-all duration-200
                    ${isActive ? "text-primary scale-105" : "text-gray-400 hover:text-gray-500"}`}
                >
                  {/* 아이콘 영역: bg-current를 통해 부모의 text 컬러를 아이콘 색으로 사용합니다. */}
                  <span
                    aria-hidden="true"
                    className="w-5 h-5 bg-current transition-colors"
                    style={iconMaskStyle(tab.iconSrc)}
                  />
                  <span
                    className={`text-[11px] leading-none ${isActive ? "font-bold" : "font-medium"}`}
                  >
                    {tab.label}
                  </span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
};

export default BottomTab;
