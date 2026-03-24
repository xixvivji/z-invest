import { useNavigate, useLocation } from "react-router-dom";
import { Header } from "@/widgets/header/Header";
import { useState } from "react";

type LocationState = {
  agreeId?: string;
};

export default function MarketingTermsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [checked, setChecked] = useState(false);

  const state = location.state as LocationState;

  const handleAgree = () => {
    if (!checked) return;

    navigate("/account-open/step2", {
      state: { agreeId: state?.agreeId },
    });
  };

  return (
    <div className="min-h-screen bg-white">
      {/* 헤더 고정 */}
      <Header title="마케팅 정보 수신 동의" showBackButton />

      {/* 본문: 헤더 아래, 버튼 위까지 스크롤 */}
      <div
        className="pt-14 pb-32 px-5 text-sm leading-relaxed whitespace-pre-wrap break-words overflow-y-auto max-w-[600px] mx-auto"
        style={{ height: "calc(100vh - 56px - 96px)" }}
      >
        <h2 className="font-bold mb-4">마케팅 정보 수신 동의</h2>
        <p className="mb-4">
          회사는 이벤트 및 혜택 정보를 제공하기 위해 아래와 같이 마케팅 정보를
          발송할 수 있습니다.
        </p>
        <p className="font-semibold mt-4 mb-2">1. 수신 항목</p>
        <p className="mb-3">이벤트, 금융 상품 안내, 혜택 및 프로모션 정보</p>
        <p className="font-semibold mt-4 mb-2">2. 수신 방법</p>
        <p className="mb-3">문자메시지(SMS), 이메일, 앱 푸시 알림</p>
        <p className="font-semibold mt-4 mb-2">3. 수신 거부</p>
        <p className="mb-3">
          이용자는 언제든지 마케팅 정보 수신을 거부할 수 있습니다.
        </p>
        <p className="font-semibold mt-4 mb-2">4. 유의사항</p>
        <p>수신 동의를 거부하더라도 서비스 이용에는 제한이 없습니다.</p>
      </div>

      {/* 버튼 하단 고정 */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4 z-50 max-w-[600px] mx-auto">
        <label className="flex gap-2 mb-4">
          <input
            type="checkbox"
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
          />
          동의합니다
        </label>
        <button
          disabled={!checked}
          onClick={handleAgree}
          className="w-full py-3 bg-primary text-white rounded-lg disabled:bg-gray-300"
        >
          동의하고 돌아가기
        </button>
      </div>
    </div>
  );
}
