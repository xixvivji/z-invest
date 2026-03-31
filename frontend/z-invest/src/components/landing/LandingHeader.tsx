import { useNavigate } from "react-router-dom";

const LandingHeader = () => {
  const navigate = useNavigate();

  return (
    <header className="fixed left-0 right-0 top-0 z-[100] border-b border-gray-200 bg-white/80 backdrop-blur-md pt-[env(safe-area-inset-top,0px)]">
      <div className="mx-auto flex h-14 w-full max-w-[480px] items-center justify-between px-4">
        <span className="bg-[linear-gradient(90deg,#7C7FD8_0%,#8D90CB_42%,#9DB8A1_72%,#A8D77E_100%)] bg-clip-text text-[18px] font-bold text-transparent">
          Z맘대로
        </span>
        <button
          type="button"
          onClick={() => navigate("/splash")}
          className="rounded-full bg-primary px-4 py-1.5 text-[13px] font-semibold text-white transition-opacity active:opacity-70"
        >
          웹으로 계속하기
        </button>
      </div>
    </header>
  );
};

export default LandingHeader;
