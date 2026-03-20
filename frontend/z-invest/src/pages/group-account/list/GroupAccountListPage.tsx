import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  formatDate,
  formatKRW,
  getInitials,
  getGroupStatusLabel,
} from "@/pages/group-account/shared/groupAccountUtils";
import type { GroupAccountSummary } from "@/shared/api/group_account";
import { getGroupAccounts } from "@/shared/api/group_account";
import { getMyProfile } from "@/shared/api/profile";
import { Header } from "@/widgets/header/Header";

function ChevronRightIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-[18px] w-[18px]"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
  );
}

function GroupCard({
  group,
  isLeader,
  onClick,
}: {
  group: GroupAccountSummary;
  isLeader: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full rounded-[30px] border border-[#E6E8EE] bg-white px-4 py-4 text-left shadow-[0_2px_10px_rgba(31,36,53,0.04)]"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-[64px] w-[64px] items-center justify-center rounded-[20px] bg-[#F0EEFF] text-[18px] font-bold text-primary">
          {getInitials(group.groupName)}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[#F0EEFF] px-2 py-1 text-[10px] font-medium text-[#8D84F4]">
              {isLeader ? "방장" : "멤버"}
            </span>
            <span className="rounded-full bg-[#EEF1F6] px-2 py-1 text-[10px] font-medium text-[#6A7083]">
              {getGroupStatusLabel(group.status)}
            </span>
          </div>

          <h3 className="mt-2 truncate text-[15px] font-semibold tracking-[-0.02em] text-[#2B3040]">
            {group.groupName}
          </h3>

          <p className="mt-1 truncate text-[12px] font-medium text-[#8B92A3]">
            {group.stockAccountNumber}
          </p>

          <p className="mt-2 text-[12px] font-medium text-[#6A7083]">
            예수금 ₩{formatKRW(group.cashBalance)} · 개설일{" "}
            {formatDate(group.createdAt)}
          </p>
        </div>

        <span className="shrink-0 text-[#A8AEBC]" aria-hidden="true">
          <ChevronRightIcon />
        </span>
      </div>
    </button>
  );
}

const GroupAccountListPage = () => {
  const navigate = useNavigate();
  const [profileName, setProfileName] = useState("사용자");
  const [profileUserId, setProfileUserId] = useState("");
  const [userKey, setUserKey] = useState<string | null>(null);
  const [groups, setGroups] = useState<GroupAccountSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      try {
        setIsLoading(true);
        setErrorMessage("");

        const profileResponse = await getMyProfile();
        const profile = profileResponse.data;

        if (!profile.userKey) {
          throw new Error("금융 userKey가 없습니다.");
        }

        const accounts = await getGroupAccounts(profile.userKey);
        if (!isMounted) {
          return;
        }

        setProfileName(profile.name || "사용자");
        setProfileUserId(profile.userId || "");
        setUserKey(profile.userKey);
        setGroups(accounts.groups ?? []);
      } catch (error) {
        if (!isMounted) {
          return;
        }

        console.error(error);
        setErrorMessage("모임 목록을 불러오지 못했습니다.");
        setGroups([]);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <Header
        backgroundClass="bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/65"
        title={
          <span className="text-[17px] font-semibold tracking-[-0.02em] text-[#1F2435]">
            모임 관리
          </span>
        }
      />

      <main className="mx-auto w-full max-w-[360px] px-4 pb-[calc(88px+env(safe-area-inset-bottom,0px))] pt-[72px]">
        <section className="flex items-center gap-4 py-3">
          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#D8DBE3] bg-[#F7F8FB] text-[18px] font-bold text-primary">
            {getInitials(profileName)}
          </div>

          <div className="min-w-0">
            <p className="text-[17px] font-semibold tracking-[-0.02em] text-[#1F2435]">
              {profileName}
            </p>
            <p className="mt-1 text-[11px] font-medium text-[#7B8192]">
              {profileUserId ? `@${profileUserId}` : "내 모임 계좌 목록"}
            </p>
          </div>
        </section>

        {errorMessage ? (
          <div className="mt-4 rounded-[20px] border border-[#F2D4D4] bg-[#FFF7F7] px-4 py-3 text-[13px] font-medium text-[#C15D5D]">
            {errorMessage}
          </div>
        ) : null}

        <section className="mt-4 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-[#1F2435]">
              내 모임 리스트
            </h2>
            <span className="text-[12px] font-medium text-[#8B92A3]">
              총 {groups.length}개
            </span>
          </div>

          {isLoading ? (
            <div className="rounded-[24px] border border-[#E6E8EE] bg-white px-5 py-6 text-center text-[14px] font-medium text-[#8B90A0] shadow-[0_2px_10px_rgba(31,36,53,0.04)]">
              모임 목록을 불러오는 중입니다.
            </div>
          ) : groups.length ? (
            <div className="space-y-4">
              {groups.map((group) => (
                <GroupCard
                  key={group.groupId}
                  group={group}
                  isLeader={group.leaderUserKey === userKey}
                  onClick={() =>
                    navigate(`/group-account?groupId=${group.groupId}`)
                  }
                />
              ))}
            </div>
          ) : (
            <div className="rounded-[24px] border border-dashed border-[#D8DCE8] bg-[#FAFBFD] px-5 py-6 text-center text-[14px] font-medium text-[#8B90A0]">
              표시할 모임이 없습니다.
            </div>
          )}

          <button
            type="button"
            onClick={() => navigate("/group-account/create")}
            className="flex w-full flex-col items-center justify-center gap-2 rounded-[30px] border-2 border-dashed border-[#D8D4F7] bg-transparent px-4 py-4 text-[#8B84F4]"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F0EEFF]">
              <PlusIcon />
            </div>
            <span className="text-[14px] font-medium">새 모임 만들기</span>
          </button>
        </section>
      </main>
    </div>
  );
};

export default GroupAccountListPage;
