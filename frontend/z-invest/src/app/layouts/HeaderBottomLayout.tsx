import { useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import Header from "@/widgets/header/Header";
import BottomTab from "@/widgets/bottom-tab/BottomTab";
import { getIconStyle } from "@/widgets/header/getIconStyle";
import NotificationBell from "@/widgets/notification-bell/NotificationBell";
import testIcon from "@/shared/assets/icons/test.svg";
import centerIcon from "@/shared/assets/icons/center.svg";

const profileMenuItems = [
  {
    id: "investment-test",
    label: "투자 성향 테스트",
    icon: "test" as const,
    onClick: (navigate: ReturnType<typeof useNavigate>) =>
      navigate("/investment-test"),
  },
  {
    id: "support",
    label: "고객센터",
    icon: "center" as const,
    onClick: (navigate: ReturnType<typeof useNavigate>) => navigate("/faq"),
  },
  {
    id: "settings",
    label: "설정",
    icon: "setting" as const,
    onClick: (navigate: ReturnType<typeof useNavigate>) =>
      navigate("/profile/settings"),
  },
] as const;

const HeaderBottomLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [openMenuLocationKey, setOpenMenuLocationKey] = useState<string | null>(
    null,
  );
  const isInvestRoute = location.pathname.startsWith("/invest/");
  const isGroupAccountRoute = location.pathname.startsWith("/group-account");
  const isGroupAccountHomeRoute = location.pathname === "/group-account";
  const isGroupAccountListRoute = location.pathname === "/group-account/list";
  const isGroupPortfolioRoute = location.pathname === "/portfolio/group";
  const isProfileRoute = location.pathname === "/profile";
  const isProfileMenuOpen =
    isProfileRoute && openMenuLocationKey === location.key;
  const hasPageLevelHeader =
    isInvestRoute || isGroupAccountRoute || isGroupPortfolioRoute;
  const mainContentClassName = hasPageLevelHeader
    ? isInvestRoute || isGroupPortfolioRoute || isGroupAccountListRoute
      ? ""
      : isGroupAccountHomeRoute
        ? "pb-[96px]"
        : "pb-32"
    : "pb-32 pt-14";

  return (
    <div className="relative min-h-screen bg-transparent">
      {hasPageLevelHeader ? null : (
        <Header
          backgroundClass="bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/65"
          showBackButton={!isProfileRoute}
          rightContent={
            isProfileRoute ? (
              <div className="flex items-center gap-1">
                <NotificationBell />
                <button
                  type="button"
                  onClick={() =>
                    setOpenMenuLocationKey((prev) =>
                      prev === location.key ? null : location.key,
                    )
                  }
                  className="flex h-10 w-10 items-center justify-center text-slate-800 active:opacity-60"
                  aria-label="메뉴"
                >
                  <span
                    className="h-5 w-5 bg-current"
                    style={getIconStyle("/icons/header/menu.svg")}
                  />
                </button>
              </div>
            ) : undefined
          }
        />
      )}

      {isProfileMenuOpen ? (
        <>
          <button
            type="button"
            aria-label="메뉴 닫기"
            onClick={() => setOpenMenuLocationKey(null)}
            className="fixed inset-0 z-[101] bg-black/5"
          />
          <div className="fixed left-4 right-4 top-[4.4rem] z-[102] mx-auto max-w-[320px]">
            <div className="rounded-[18px] border border-[#dadce3] bg-[#f7f7f8] px-4 py-3 shadow-[0_18px_36px_rgba(29,32,51,0.14)]">
              <div className="overflow-hidden rounded-[12px] border border-[#e0e2e8] bg-white">
                {profileMenuItems.map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      item.onClick(navigate);
                      setOpenMenuLocationKey(null);
                    }}
                    className={`flex w-full items-center justify-between px-4 py-4 text-left ${
                      index !== profileMenuItems.length - 1
                        ? "border-b border-[#eef0f4]"
                        : ""
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#eef0f4] text-[14px] font-bold text-[#70778a]">
                        {item.icon === "setting" ? (
                          <span
                            className="h-4 w-4 bg-current"
                            style={getIconStyle("/icons/header/setting.svg")}
                          />
                        ) : item.icon === "test" ? (
                          <img
                            src={testIcon}
                            alt=""
                            aria-hidden="true"
                            className="h-4 w-4 object-contain"
                          />
                        ) : item.icon === "center" ? (
                          <img
                            src={centerIcon}
                            alt=""
                            aria-hidden="true"
                            className="h-4 w-4 object-contain"
                          />
                        ) : null}
                      </span>
                      <span className="text-[14px] font-semibold text-[#1f2235]">
                        {item.label}
                      </span>
                    </div>
                    <span className="text-[18px] text-[#a8aec0]">&gt;</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </>
      ) : null}

      <main className={mainContentClassName}>
        <div className="mx-auto max-w-[480px]">
          <Outlet />
        </div>
      </main>
      <BottomTab />
    </div>
  );
};

export default HeaderBottomLayout;
