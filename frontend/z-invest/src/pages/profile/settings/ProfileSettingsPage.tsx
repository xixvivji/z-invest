import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  getMyNotificationSettings,
  updateMyNotificationSettings,
} from "@/shared/api/notifications";
import {
  requestFcmPermissionAndRegister,
  unregisterFcmToken,
} from "@/shared/lib/fcm/fcmClient";

type ToggleId = "all" | "price" | "group";

type ToggleItem = {
  id: ToggleId;
  label: string;
  description: string;
  icon: string;
};

const toggleRows: ToggleItem[] = [
  {
    id: "all",
    label: "전체 알림",
    description: "앱 푸시 알림 전체 수신 여부를 설정합니다.",
    icon: "N",
  },
  {
    id: "price",
    label: "가격 알림",
    description: "관심 종목 가격 변동 알림을 받습니다.",
    icon: "₩",
  },
  {
    id: "group",
    label: "모임 알림",
    description: "모임 초대, 투자 투표, 해산 관련 알림을 받습니다.",
    icon: "G",
  },
];

const serviceLinks = [
  { id: "faq", label: "FAQ", icon: "F", to: "/faq", state: { from: "settings" } },
  { id: "terms", label: "이용약관", icon: "T", to: "/service-term", state: { from: "settings" } },
  { id: "privacy", label: "개인정보 처리방침", icon: "P", to: "/privacy-term", state: { from: "settings" } },
] as const;

function SettingsIcon({ glyph }: { glyph: string }) {
  return (
    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-600">
      {glyph}
    </span>
  );
}

function ToggleSwitch({ enabled }: { enabled: boolean }) {
  return (
    <span
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
        enabled ? "bg-secondary" : "bg-slate-300"
      }`}
      aria-hidden="true"
    >
      <span
        className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
          enabled ? "translate-x-5" : "translate-x-1"
        }`}
      />
    </span>
  );
}

const ProfileSettingsPage = () => {
  const [toggleState, setToggleState] = useState<Record<ToggleId, boolean>>({
    all: false,
    price: false,
    group: false,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<ToggleId | null>(null);

  useEffect(() => {
    void getMyNotificationSettings()
      .then((res) => {
        setToggleState({
          all: res.data.allEnabled,
          price: res.data.priceEnabled,
          group: res.data.groupEnabled,
        });
      })
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, []);

  const syncState = async (nextState: Record<ToggleId, boolean>) => {
    const response = await updateMyNotificationSettings({
      allEnabled: nextState.all,
      priceEnabled: nextState.price,
      groupEnabled: nextState.group,
    });
    setToggleState({
      all: response.data.allEnabled,
      price: response.data.priceEnabled,
      group: response.data.groupEnabled,
    });
  };

  const flipToggle = async (id: ToggleId) => {
    if (loading || saving) {
      return;
    }

    const nextState = { ...toggleState, [id]: !toggleState[id] };
    setSaving(id);

    try {
      if (id === "all" && nextState.all) {
        await requestFcmPermissionAndRegister();
      }
      if (id === "all" && !nextState.all) {
        await unregisterFcmToken().catch(() => undefined);
      }
      await syncState(nextState);
    } catch (error: any) {
      alert(error?.message ?? "알림 설정을 변경하지 못했습니다.");
    } finally {
      setSaving(null);
    }
  };

  return (
    <section className="min-h-[calc(100vh-68px)] bg-white pb-8">
      <div className="space-y-8 px-4 pt-6">
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-500">프로필</h2>
          <Link
            to="/profile/edit"
            className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white px-1 py-1"
          >
            <div className="flex items-center gap-3">
              <SettingsIcon glyph="P" />
              <div>
                <p className="font-semibold text-slate-800">프로필 수정</p>
                <p className="text-xs text-slate-500">이름과 프로필 이미지를 변경합니다.</p>
              </div>
            </div>
            <span className="pr-2 text-slate-400">&gt;</span>
          </Link>
        </section>

        {/*<section className="space-y-3">*/}
        {/*  <h2 className="text-sm font-semibold text-slate-500">계좌</h2>*/}
        {/*  <Link*/}
        {/*    to="/account/settings"*/}
        {/*    className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white px-1 py-1"*/}
        {/*  >*/}
        {/*    <div className="flex items-center gap-3">*/}
        {/*      <SettingsIcon glyph="A" />*/}
        {/*      <div>*/}
        {/*        <p className="font-semibold text-slate-800">계좌 설정</p>*/}
        {/*        <p className="text-xs text-slate-500">이체 한도와 계좌 정보를 관리합니다.</p>*/}
        {/*      </div>*/}
        {/*    </div>*/}
        {/*    <span className="pr-2 text-slate-400">&gt;</span>*/}
        {/*  </Link>*/}
        {/*</section>*/}

        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-500">알림</h2>
          <div className="space-y-2">
            {toggleRows.map((item) => {
              const enabled = toggleState[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => void flipToggle(item.id)}
                  disabled={loading || saving !== null}
                  className="flex w-full items-center justify-between rounded-2xl border border-slate-100 bg-white px-3 py-3 text-left disabled:opacity-60"
                >
                  <div className="flex items-center gap-3">
                    <SettingsIcon glyph={item.icon} />
                    <div>
                      <p className="font-semibold text-slate-800">{item.label}</p>
                      <p className="text-xs text-slate-500">{item.description}</p>
                    </div>
                  </div>
                  <ToggleSwitch enabled={enabled} />
                </button>
              );
            })}
          </div>
          <p className="px-1 text-xs leading-5 text-slate-500">
            전체 알림을 켜면 브라우저 알림 권한을 요청합니다. 권한을 허용하면 모임 초대, 투자
            투표, 체결 같은 주요 알림을 푸시로 받을 수 있습니다.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-500">서비스 안내</h2>
          <div className="space-y-2">
            {serviceLinks.map((item) => (
              <Link
                key={item.id}
                to={item.to}
                state={item.state}
                className="flex w-full items-center justify-between rounded-2xl border border-slate-100 bg-white px-3 py-3 text-left"
              >
                <div className="flex items-center gap-3">
                  <SettingsIcon glyph={item.icon} />
                  <span className="font-semibold text-slate-800">{item.label}</span>
                </div>
                <span className="text-slate-400">&gt;</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </section>
  );
};

export default ProfileSettingsPage;
