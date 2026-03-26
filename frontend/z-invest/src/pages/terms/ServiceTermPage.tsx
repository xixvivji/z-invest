import { useNavigate, useLocation } from "react-router-dom";
import { Header } from "@/widgets/header/Header";
import { useState } from "react";

type LocationState = {
  agreeId?: string;
  from?: string;
};

export default function ServiceTermsPage() {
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
      <Header title="서비스 이용약관" showBackButton />
      <div
        className="pt-14 pb-32 px-5 text-sm leading-relaxed whitespace-pre-wrap break-words overflow-y-auto max-w-[600px] mx-auto"
        style={{ height: "calc(100vh - 56px - 96px)" }}
      >
        <h2 className="font-bold mb-4">서비스 이용약관</h2>
        <p className="mb-4">
          본 약관은 서비스 이용과 관련하여 회사와 이용자 간의 권리, 의무 및
          책임사항을 규정합니다.
        </p>
        <p className="font-semibold mt-4 mb-2">1. 서비스 제공</p>
        <p className="mb-3">
          회사는 계좌 개설 및 금융 관련 서비스를 제공합니다.
        </p>
        <p className="font-semibold mt-4 mb-2">2. 이용자의 의무</p>
        <p className="mb-3">
          이용자는 관련 법령 및 본 약관을 준수해야 하며, 부정한 방법으로
          서비스를 이용해서는 안 됩니다.
        </p>
        <p className="font-semibold mt-4 mb-2">3. 서비스 이용 제한</p>
        <p className="mb-3">
          부정 이용 또는 법령 위반 시 서비스 이용이 제한될 수 있습니다.
        </p>
        <p className="font-semibold mt-4 mb-2">4. 책임 제한</p>
        <p>
          회사는 천재지변 등 불가항력적인 사유로 인한 서비스 장애에 대해 책임을
          지지 않습니다.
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
