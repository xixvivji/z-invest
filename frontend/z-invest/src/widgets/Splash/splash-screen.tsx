interface SplashScreenProps {
  progress: number;
}

export function SplashScreen({ progress }: SplashScreenProps) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F2F2F2] px-6 text-[#8C92CC]">
      <div className="flex w-full max-w-sm flex-1 flex-col items-center justify-center">
        <img
          src="/images/Logo.png"
          alt="Z-Invest"
          className="mb-1 h-28 w-28 object-contain"
        />
        <h1 className="bg-[linear-gradient(90deg,#7C7FD8_0%,#8D90CB_42%,#9DB8A1_72%,#A8D77E_100%)] bg-clip-text text-3xl font-semibold tracking-[-0.03em] text-transparent">
          Z맘대로
        </h1>
        <p className="mt-1 text-sm text-[#95A0B6]">Scroll, Tap, Invest</p>
      </div>

      <div className="w-full max-w-sm pb-10 ">
        <p className="mb-2 text-right text-xs text-[#C2D1CA]">
          서버에 접속 중입니다.
        </p>
        <div className="h-1 overflow-hidden rounded-full bg-[#CFD7E1]">
          <div
            className="h-full rounded-full bg-[linear-gradient(90deg,#7C77D8_0%,#8E91CB_42%,#98B7A6_74%,#A7D97B_100%)] transition-[width] duration-75 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </main>
  );
}

export default SplashScreen;
