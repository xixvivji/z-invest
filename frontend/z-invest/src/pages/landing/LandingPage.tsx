import { useNavigate } from "react-router-dom";
import LandingHeader from "@/components/landing/LandingHeader";
import InstallButton from "@/components/landing/InstallButton";

export const LANDING_VISITED_KEY = "z_landing_visited";

const FEATURES = [
  { icon: "📱", label: "숏폼 투자\n콘텐츠" },
  { icon: "🤝", label: "그룹\n공동 투자" },
  { icon: "📊", label: "실시간\n포트폴리오" },
] as const;

const LandingPage = () => {
  const navigate = useNavigate();

  // 마운트 시 즉시 저장하면 FCM 등 다른 컴포넌트의 리렌더로 인해
  // RootPage가 재실행되어 바로 /splash로 튕기는 버그가 있음.
  // 사용자가 명시적으로 CTA를 누를 때만 플래그를 저장한다.
  const handleContinueOnWeb = () => {
    localStorage.setItem(LANDING_VISITED_KEY, "true");
    navigate("/splash");
  };

  return (
    <div className="min-h-screen bg-white">
      <LandingHeader onContinue={handleContinueOnWeb} />

      {/* 배경 장식 — Landing 전용, fixed + -z-10 으로 앱 레이아웃에 영향 없음 */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute -left-[12%] -top-[6%] h-[34vh] w-[72vw] max-w-[320px] rounded-full bg-[radial-gradient(circle_at_center,rgba(124,119,216,0.12)_0%,rgba(124,119,216,0.06)_34%,rgba(124,119,216,0)_74%)]" />
        <div className="absolute -bottom-[10%] -right-[12%] h-[40vh] w-[76vw] max-w-[340px] rounded-full bg-[radial-gradient(circle_at_center,rgba(167,217,123,0.16)_0%,rgba(152,183,166,0.08)_38%,rgba(167,217,123,0)_76%)]" />
      </div>

      {/*
        반응형 스코프:
        - 모바일: 전체 너비
        - 데스크탑: max-w-[480px] 중앙 정렬
        이 컨테이너 밖의 기존 앱 UI는 영향받지 않음
      */}
      <div className="mx-auto min-h-screen max-w-[480px] px-6 pt-14">
        <div className="flex min-h-[calc(100vh-56px)] flex-col items-center justify-between py-10">

          {/* 히어로 섹션 */}
          <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
            <img
              src="/images/Logo.png"
              alt="Z맘대로 로고"
              className="mb-2 h-24 w-24 object-contain"
            />
            <h1 className="bg-[linear-gradient(90deg,#7C7FD8_0%,#8D90CB_42%,#9DB8A1_72%,#A8D77E_100%)] bg-clip-text text-4xl font-bold text-transparent">
              Z맘대로
            </h1>
            <p className="text-sm text-[#95A0B6]">Scroll, Tap, Invest</p>

            <div className="mt-8 space-y-1.5 text-center">
              <p className="text-[22px] font-bold text-[#111111]">
                MZ세대를 위한 투자 플랫폼
              </p>
              <p className="text-[15px] leading-relaxed text-gray-5">
                쇼츠로 배우고, 함께 투자하세요.
                <br />
                Z세대가 만든 투자 커뮤니티
              </p>
            </div>
          </div>

          {/* 기능 하이라이트 */}
          <div className="mb-8 grid w-full grid-cols-3 gap-3">
            {FEATURES.map((item) => (
              <div
                key={item.label}
                className="flex flex-col items-center gap-2 rounded-2xl bg-gray-1 px-2 py-4"
              >
                <span className="text-2xl">{item.icon}</span>
                <span className="whitespace-pre-line text-center text-[12px] font-medium leading-snug text-gray-6">
                  {item.label}
                </span>
              </div>
            ))}
          </div>

          {/* CTA 버튼 영역 */}
          <div className="w-full space-y-3">
            <button
              type="button"
              onClick={handleContinueOnWeb}
              className="w-full rounded-2xl bg-primary px-6 py-4 text-[16px] font-semibold text-white transition-opacity active:opacity-80"
            >
              웹으로 계속하기
            </button>
            {/* beforeinstallprompt 이벤트가 발생한 경우에만 렌더링됨 */}
            <InstallButton />
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
