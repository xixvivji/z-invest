const LandingPageFooter = () => {
  return (
    <footer className="border-t border-gray-3 bg-white py-10">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
          <span className="bg-[linear-gradient(90deg,#7C7FD8_0%,#8D90CB_42%,#9DB8A1_72%,#A8D77E_100%)] bg-clip-text text-[18px] font-bold text-transparent">
            Z맘대로
          </span>
          <p className="text-[13px] text-gray-5">
            © 2025 Z맘대로. All rights reserved.
          </p>
          <p className="text-[12px] text-gray-4">Scroll, Tap, Invest</p>
        </div>
      </div>
    </footer>
  );
};

export default LandingPageFooter;
