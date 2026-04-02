import { useState, useEffect } from "react";

interface LandingNavbarProps {
  onInstallApp: () => void;
  onContinueWeb: () => void;
}

const LandingNavbar = ({ onInstallApp, onContinueWeb }: LandingNavbarProps) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <nav
      className={`fixed left-0 right-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-gray-3 bg-white/90 shadow-sm backdrop-blur-xl"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <span className="bg-[linear-gradient(90deg,#7C7FD8_0%,#8D90CB_42%,#9DB8A1_72%,#A8D77E_100%)] bg-clip-text text-[20px] font-bold text-transparent">
          Z맘대로
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onContinueWeb}
            className="hidden rounded-full px-4 py-2 text-[14px] font-medium text-gray-6 transition-colors hover:bg-gray-2 sm:block"
          >
            웹으로 계속하기
          </button>
          <button
            type="button"
            onClick={onInstallApp}
            className="rounded-full bg-primary px-5 py-2 text-[14px] font-semibold text-white transition-opacity hover:opacity-90 active:opacity-80"
          >
            앱으로 시작하기
          </button>
        </div>
      </div>
    </nav>
  );
};

export default LandingNavbar;
