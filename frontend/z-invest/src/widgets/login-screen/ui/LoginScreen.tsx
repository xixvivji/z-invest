import "./LoginScreen.css";
import { Button } from "@/shared/ui/button/Button";

export const LoginScreen = () => {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[rgb(255,255,255)] text-slate-900">
      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[420px] flex-col justify-center px-8 py-16 text-left">
        <header className="flex items-center gap-3">
          <img
            alt="Z-Invest logo"
            className="h-8 w-auto object-contain"
            src="/images/Logo.png"
          />
          <span className="bg-[linear-gradient(90deg,#7C7FD8_0%,#8D90CB_42%,#9DB8A1_72%,#A8D77E_100%)] bg-clip-text text-[2.2rem] font-normal leading-none tracking-[-0.06em] text-transparent">
            맘대로
          </span>
        </header>

        <section className="mt-12 flex flex-col items-start text-left">
          <h1
            className="max-w-[320px] font-normal tracking-[-0.06em] text-[#020202] text-left"
            style={{
              fontSize: "clamp(28px, 6vw, 42px)",
              lineHeight: 1.25,
              wordBreak: "keep-all",
            }}
          >
            당신의 투자를
            <br />
            <span className="text-[#7D78DE]">가장 감각적으로</span>
          </h1>

          <p className="mt-6 max-w-[320px] text-left text-[1rem] font-normal leading-[1.65] tracking-[-0.03em] text-[#A7AFBF]">
            Z세대를 위한 새로운 투자 플랫폼,
            <br />
            지금 바로 시작해보세요.
          </p>
        </section>

        <footer className="mt-12 w-full text-left">
          <Button
            type="button"
            width="full"
            className="login-cta h-12 rounded-xl px-5 text-sm font-semibold text-white"
          >
            SSAFY로 시작하기
          </Button>
        </footer>
      </div>

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-[10rem] -top-[10rem] h-[24rem] w-[24rem] rounded-full bg-[radial-gradient(circle,rgba(125,123,239,0.18)_0%,rgba(141,144,203,0.10)_36%,rgba(255,255,255,0)_74%)]" />
        <div className="absolute bottom-[-16rem] right-[-8rem] h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(circle,rgba(185,209,166,0.34)_0%,rgba(255,255,255,0)_68%)]" />
      </div>
    </main>
  );
};
