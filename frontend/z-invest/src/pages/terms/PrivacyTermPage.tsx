import { useNavigate, useLocation } from "react-router-dom";
import { Header } from "@/widgets/header/Header";
import { useState } from "react";

type LocationState = {
  agreeId?: string;
  from?: string;
};

export default function PrivacyTermsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [checked, setChecked] = useState(false);

  const state = location.state as LocationState;
  const isSettingsView = state?.from === "settings";

  const handleAgree = () => {
    if (!checked) return;

    navigate("/account-open/step2", {
      state: { agreeId: state?.agreeId },
    });
  };

  return (
    <div className="min-h-screen bg-white">
      <Header title="개인정보 수집 및 이용 동의" showBackButton />
      <div
        className="pt-14 pb-32 px-5 text-sm leading-relaxed whitespace-pre-wrap break-words overflow-y-auto max-w-[600px] mx-auto"
        style={{ height: "calc(100vh - 56px - 96px)" }}
      >
        <h2 className="font-bold mb-4">개인정보 수집 및 이용 동의</h2>
        <p className="mb-4">
          회사는 서비스 제공을 위해 최소한의 개인정보를 수집 및 이용합니다.
        </p>
        <p className="font-semibold mt-4 mb-2">1. 수집 항목</p>
        <p className="mb-3">이름, 생년월일, 휴대전화번호, 계좌정보 등</p>
        <p className="font-semibold mt-4 mb-2">2. 이용 목적</p>
        <p className="mb-3">회원 관리, 본인 확인, 금융 서비스 제공</p>
        <p className="font-semibold mt-4 mb-2">3. 보유 및 이용 기간</p>
        <p className="mb-3">
          서비스 이용 기간 동안 또는 관련 법령에 따른 보관 기간까지
        </p>
        <p className="font-semibold mt-4 mb-2">4. 동의 거부 권리</p>
        <p>
          이용자는 개인정보 제공에 동의하지 않을 수 있으며, 이 경우 서비스
          이용이 제한될 수 있습니다.
        </p>
      </div>
      {!isSettingsView && (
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
      )}
    </div>
  );
}
