import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { InviteMembersModal } from "@/pages/group-account/shared/InviteMembersModal";
import { groupAccountInviteFriends } from "@/pages/group-account/shared/groupAccountInviteMock";
import { Header } from "@/widgets/header/Header";
import investSuggestIcon from "@/shared/assets/icons/invest_suggest.svg";
import { cn } from "@/shared/lib/utils/cn";
import { Button } from "@/shared/ui/button/Button";
import { getIconStyle } from "@/widgets/header/getIconStyle";

interface GoalSummary {
  category: string;
  title: string;
  ddayLabel: string;
  currentAmountKRW: number;
  targetAmountKRW: number;
  progress: number;
  startDate: string;
  imageUrl: string;
}

interface Member {
  id: string;
  name: string;
  role?: string;
  imageUrl: string;
}

interface ProposalItem {
  id: string;
  title: string;
  subtitle: string;
  time: string;
  status: string;
  iconLabel: string;
  iconClassName: string;
  statusClassName: string;
}

const goalSummary: GoalSummary = {
  category: "여행",
  title: "제주도 푸른밤 여행",
  ddayLabel: "D-45일 남음",
  currentAmountKRW: 1_500_000,
  targetAmountKRW: 3_000_000,
  progress: 50,
  startDate: "2026.01.01",
  imageUrl:
    "https://lh3.googleusercontent.com/aida-public/AB6AXuCl_Z0X0056Po-3EoBb4GuKHM7Ql3IGrFzkyBri-A8mtuecG0rc0gnO2h5b3XFFQ4HzsZqU5NoO9MXQIT6Yh4n50XCa7dfSoi2ojWyBOYt4MwavYRmzuM6h62ENEYEbYjcUPonFu91YtjJL2tzdG2hfQP0vKTfhuiPGII6NOkK-Uyvi5Wchnws8K-935BKdSSazUmNeeUB7ayPz4uM5YRuLoK7OKizmjb5T8wmBsvfTP66_1Q5v_DxjopKVRvLBSlA9uQS8zo0NHbE",
};

const members: Member[] = [
  {
    id: "me",
    name: "나",
    role: "방장",
    imageUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCGDFcMPO-k9LhT9bF9GNJ3s9KbP7T2xkyN5SjDyHqBtV1RJ3RD0OEC54Keby_lblSH34XbTcwdkL3HoZcFc_eIfk0QVXTiYcjG7B7U4RZQi-GJGsm0W33wN8YwPnsAyeEMebiVOuFgNeOkZmqw313n8RZF4kOnCqCKUeSg-oaMDfDoc6YrbDXLkuhTptrg_jp6IIBCbMczPaWLdu-wkrdOuDxDtiJMF94W_RiDSK4DaJlPATE17UITxva_pZydb3XbxpDPsDlEC2A",
  },
  {
    id: "minsu",
    name: "민수",
    imageUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuAch57E2LyLbcHr68ejmiyUaMqZEvA5EgLMqrCC-3vIxOO3Al0-EP1USdPbKuzUzO1o9gS5M4A3JnYmtizKnevPyVLJLTEIAZLv1W79zqCdn6TYsPiPXSw4Yecyaorp5liRtUYIExOXBHRDmfSFCN5HcjZn_40n67l2hY0RdtmwabDXYKa0Cq4ux3-QD3cjm7EBOpjWwiCCCo4fwR-vEbV8aisvXYM9OgB2YYm95LjTQeKHIUrDgGA6JIEgWZzVrB3m4ihsBx5CnxE",
  },
  {
    id: "jieun",
    name: "지은",
    imageUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDtipGqK4Kb8CUgVA9ulJL2s4Zz8rPsZNePfYXhoDlSMHHaEsnYu8hXpmLo5YE0ZCocuNE9mkzNgipC9o_bZ1mbvP7wOOCvbSmfiFbW9qaAiMOiCry-raUGYI8fcOFYYJ2Smz0rBwZemnL6N7nD_wPoiyY7duTNs3g9Vu8TPVESJrIB8n4b0Bjn7a7soPzujhFERjBSvzdrFeQ4SeNemQfk2TleEbd57mdkhyCHx5-hkDQeuYs9y_hpGKaB1lPz9DZiGes5iemvgoQ",
  },
  {
    id: "hyunu",
    name: "현우",
    imageUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDODNqN1PnPF671DtDRNYBACuct87Cjs9s2E69Z5Gw1QVmC-KC5nE-Bu7xEaatGI8Gfnq2uteiWCcOzcUR6TR6jzxSoXvgfFl1smuF0RhHIuh1RSknT-REf2FXITXhTCYzuZ_C0Xz3mZaw3YDEPSLod_WiPi_oY05Chq-mxsUQQjabLHxSWY9k4AE_TnlVfba-Yk4rxVSwtlO09xAzwPvMR_A_CpgtYVZufJdkRiJVDI2SY2eGnYyW4kfWXFj022KjsmwB-Tmt4Ptg",
  },
];

const proposalItems: ProposalItem[] = [
  {
    id: "proposal",
    title: "대한항공 주식 2주 매수",
    subtitle: "민수님이 제안했습니다.",
    time: "2시간 전",
    status: "투표중",
    iconLabel: "✈",
    iconClassName: "bg-[#EEF1FF] text-[#6E7FF2]",
    statusClassName: "bg-[#EEF0F5] text-[#6A7083]",
  },
  {
    id: "deposit",
    title: "CMA 통장 입금",
    subtitle: "완료된 투자입니다.",
    time: "1일 전",
    status: "완료",
    iconLabel: "↻",
    iconClassName: "bg-[#EFF8F0] text-[#78B97C]",
    statusClassName: "bg-[#E8F7EA] text-[#7CBC7A]",
  },
];

function formatKRW(value: number) {
  return new Intl.NumberFormat("ko-KR").format(Math.round(value));
}

const GroupAccountHomePage = () => {
  const navigate = useNavigate();
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [invitedIds, setInvitedIds] = useState<string[]>([]);

  const toggleInvite = (friendId: string) => {
    setInvitedIds((prev) =>
      prev.includes(friendId)
        ? prev.filter((id) => id !== friendId)
        : [...prev, friendId],
    );
  };

  const openInviteModal = () => {
    setInviteModalOpen(true);
  };

  const closeInviteModal = () => {
    setInviteModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-white/80 pb-28">
      <div
        className={cn(
          "transition-[filter,opacity,transform] duration-200",
          inviteModalOpen &&
            "pointer-events-none scale-[0.995] blur-[4px] brightness-[0.88]",
        )}
      >
        <Header
          title="모임 투자"
          showBackButton={false}
          rightContent={
            <button
              type="button"
              onClick={() => navigate("/group-account/list")}
              className="flex h-10 w-10 items-center justify-center text-[#2C3143] active:opacity-60"
              aria-label="설정 열기"
            >
              <span
                className="h-5 w-5 bg-current"
                style={getIconStyle("/icons/header/setting.svg")}
              />
            </button>
          }
        />

        <main className="px-4 pb-6 pt-[72px]">
          <section className="overflow-hidden rounded-[26px]">
            <div className="relative h-[180px]">
              <img
                src={goalSummary.imageUrl}
                alt={goalSummary.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#182133]/68 via-[#182133]/18 to-[#EDF3FA]/10" />

              <div className="absolute left-6 top-[70px] rounded-full bg-[#A8D77D] px-5 py-1 text-[12px] font-bold text-[#49642C]">
                {goalSummary.category}
              </div>

              <div className="absolute inset-x-0 bottom-0 px-6 pb-5">
                <h2 className="text-[18px] font-bold tracking-[-0.04em] text-white drop-shadow-sm">
                  {goalSummary.title} 🍊
                </h2>
                <p className="mt-1 text-[14px] font-semibold text-white/80">
                  {goalSummary.ddayLabel}
                </p>
              </div>
            </div>
          </section>

          <section className="mt-6 rounded-[28px] border border-[#ECECF1] bg-white px-6 py-5 shadow-[0_10px_30px_rgba(31,34,53,0.04)]">
            <p className="text-[14px] font-semibold text-[#9AA1B4]">
              현재 모인 금액
            </p>

            <div className="mt-3 flex items-end justify-between gap-3">
              <p className="text-[26px] font-extrabold tracking-[-0.04em] text-[#171C31]">
                ₩{formatKRW(goalSummary.currentAmountKRW)}
              </p>
              <p className="text-[18px] font-bold text-[#A8D77D]">
                {goalSummary.progress}%
              </p>
            </div>

            <div className="mt-4 h-3 overflow-hidden rounded-full bg-[#ECEEF3]">
              <div
                className="h-full rounded-full bg-[#A8D77D]"
                style={{ width: `${goalSummary.progress}%` }}
              />
            </div>

            <div className="mt-4 flex items-center justify-between text-[13px] font-semibold">
              <p className="text-[#B4BACC]">시작일 {goalSummary.startDate}</p>
              <p className="text-[#596078]">
                목표 ₩{formatKRW(goalSummary.targetAmountKRW)}
              </p>
            </div>
          </section>

          <section className="mt-5 flex items-center justify-end gap-4 pr-1">
            <Link
              to="/transfer/history"
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-2 py-1 text-[12px] font-semibold text-[#8A86E8]"
            >
              <span className="text-[12px]">↗</span>
              이체 내역
            </Link>

            <Link
              to="/portfolio/group"
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-2 py-1 text-[12px] font-semibold text-[#9BCC6D]"
            >
              <span className="text-[12px]">↗</span>
              포트폴리오
            </Link>
          </section>

          <section className="mt-9">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h2 className="text-[18px] font-bold tracking-[-0.03em] text-[#20253A]">
                  함께하는 멤버
                </h2>
                <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[#E8EBF3] px-1.5 text-[12px] font-bold text-[#6A7083]">
                  {members.length}
                </span>
              </div>

              <button
                type="button"
                onClick={openInviteModal}
                className="text-[15px] font-bold text-[#8F88F1]"
              >
                초대하기 +
              </button>
            </div>

            <div className="flex items-start justify-between gap-6">
              {members.map((member) => (
                <div
                  key={member.id}
                  className="flex min-w-0 flex-1 flex-col items-center"
                >
                  <div
                    className={`relative h-16 w-16 ${
                      member.role
                        ? "rounded-full ring-[3px] ring-[#8F88F1]/80 ring-offset-2 ring-offset-white"
                        : ""
                    }`}
                  >
                    <img
                      src={member.imageUrl}
                      alt={member.name}
                      className="h-full w-full rounded-full object-cover"
                    />
                    {member.role ? (
                      <span className="absolute bottom-0 left-1/2 flex -translate-x-1/2 translate-y-1/2 items-center whitespace-nowrap rounded-full bg-[#8F88F1] px-2 py-0.5 text-[10px] font-bold leading-none text-white shadow-[0_6px_14px_rgba(143,136,241,0.28)]">
                        {member.role}
                      </span>
                    ) : null}
                  </div>
                  <span className="mt-2 text-sm font-semibold text-[#53596D]">
                    {member.name}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-10">
            <div className="mb-5 flex items-center gap-5">
              <button
                type="button"
                className="text-[18px] font-bold tracking-[-0.03em] text-[#171C31]"
              >
                투자 제안
              </button>
              <button
                type="button"
                className="text-[15px] font-semibold text-[#B1B6C6]"
              >
                최근 활동
              </button>
            </div>

            <div className="space-y-4">
              {proposalItems.map((item) => (
                <Link
                  key={item.id}
                  to="/group-account/vote"
                  className="flex items-center gap-4 rounded-[26px] border border-[#EBECF1] bg-white px-4 py-4 shadow-[0_8px_24px_rgba(31,34,53,0.03)]"
                >
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-[20px] font-semibold ${item.iconClassName}`}
                  >
                    {item.iconLabel}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-[15px] font-bold text-[#3A4053]">
                          {item.title}
                        </p>
                        <p className="mt-1 text-[13px] font-semibold text-[#B1B6C6]">
                          {item.subtitle}
                        </p>
                      </div>
                      <p className="shrink-0 text-[13px] font-semibold text-[#B1B6C6]">
                        {item.time}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-3 py-1.5 text-[13px] font-bold ${item.statusClassName}`}
                  >
                    {item.status}
                  </span>
                </Link>
              ))}
            </div>
          </section>

          <section className="flex justify-center px-6 pb-2 pt-12">
            <Button
              type="button"
              width="fit"
              onClick={() => navigate("/group-account/vote")}
              className="h-[46px] w-[174px] rounded-[23px] bg-[#8F88F1] px-0 text-[17px] text-white shadow-[0_16px_28px_rgba(143,136,241,0.36)]"
            >
              <img
                src={investSuggestIcon}
                alt=""
                className="mr-2 h-[15px] w-[15px] shrink-0"
                aria-hidden="true"
              />
              투자 제안하기
            </Button>
          </section>
        </main>
      </div>

      <InviteMembersModal
        open={inviteModalOpen}
        friends={groupAccountInviteFriends}
        invitedIds={invitedIds}
        onToggleInvite={toggleInvite}
        onClose={closeInviteModal}
      />
    </div>
  );
};

export default GroupAccountHomePage;
