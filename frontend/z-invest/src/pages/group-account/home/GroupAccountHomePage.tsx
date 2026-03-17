import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { InviteMembersModal } from "@/pages/group-account/shared/InviteMembersModal";
import { groupAccountInviteFriends } from "@/pages/group-account/shared/groupAccountInviteMock";
import { Header } from "@/widgets/header/Header";
import investSuggestIcon from "@/shared/assets/icons/invest_suggest.svg";
import portfolioIcon from "@/shared/assets/icons/portfolio.svg";
import sendIcon from "@/shared/assets/icons/Send.svg";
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

interface GroupAccount {
  id: string;
  goalSummary: GoalSummary;
  members: Member[];
  proposalItems: ProposalItem[];
}

const groups: GroupAccount[] = [
  {
    id: "group1",
    goalSummary: {
      category: "여행",
      title: "제주도 푸른밤 여행",
      ddayLabel: "D-45일 남음",
      currentAmountKRW: 1_500_000,
      targetAmountKRW: 3_000_000,
      progress: 50,
      startDate: "2026.01.01",
      imageUrl:
        "https://lh3.googleusercontent.com/aida-public/AB6AXuCl_Z0X0056Po-3EoBb4GuKHM7Ql3IGrFzkyBri-A8mtuecG0rc0gnO2h5b3XFFQ4HzsZqU5NoO9MXQIT6Yh4n50XCa7dfSoi2ojWyBOYt4MwavYRmzuM6h62ENEYEbYjcUPonFu91YtjJL2tzdG2hfQP0vKTfhuiPGII6NOkK-Uyvi5Wchnws8K-935BKdSSazUmNeeUB7ayPz4uM5YRuLoK7OKizmjb5T8wmBsvfTP66_1Q5v_DxjopKVRvLBSlA9uQS8zo0NHbE",
    },
    members: [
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
    ],
    proposalItems: [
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
    ],
  },
  {
    id: "group2",
    goalSummary: {
      category: "자동차",
      title: "전기차 구매 펀드",
      ddayLabel: "D-120일 남음",
      currentAmountKRW: 3_200_000,
      targetAmountKRW: 5_000_000,
      progress: 64,
      startDate: "2025.11.15",
      imageUrl:
        "https://lh3.googleusercontent.com/aida-public/AB6AXuCl_Z0X0056Po-3EoBb4GuKHM7Ql3IGrFzkyBri-A8mtuecG0rc0gnO2h5b3XFFQ4HzsZqU5NoO9MXQIT6Yh4n50XCa7dfSoi2ojWyBOYt4MwavYRmzuM6h62ENEYEbYjcUPonFu91YtjJL2tzdG2hfQP0vKTfhuiPGII6NOkK-Uyvi5Wchnws8K-935BKdSSazUmNeeUB7ayPz4uM5YRuLoK7OKizmjb5T8wmBsvfTP66_1Q5v_DxjopKVRvLBSlA9uQS8zo0NHbE",
    },
    members: [
      {
        id: "me",
        name: "나",
        role: "방장",
        imageUrl:
          "https://lh3.googleusercontent.com/aida-public/AB6AXuCGDFcMPO-k9LhT9bF9GNJ3s9KbP7T2xkyN5SjDyHqBtV1RJ3RD0OEC54Keby_lblSH34XbTcwdkL3HoZcFc_eIfk0QVXTiYcjG7B7U4RZQi-GJGsm0W33wN8YwPnsAyeEMebiVOuFgNeOkZmqw313n8RZF4kOnCqCKUeSg-oaMDfDoc6YrbDXLkuhTptrg_jp6IIBCbMczPaWLdu-wkrdOuDxDtiJMF94W_RiDSK4DaJlPATE17UITxva_pZydb3XbxpDPsDlEC2A",
      },
      {
        id: "sujin",
        name: "수진",
        imageUrl:
          "https://lh3.googleusercontent.com/aida-public/AB6AXuDtipGqK4Kb8CUgVA9ulJL2s4Zz8rPsZNePfYXhoDlSMHHaEsnYu8hXpmLo5YE0ZCocuNE9mkzNgipC9o_bZ1mbvP7wOOCvbSmfiFbW9qaAiMOiCry-raUGYI8fcOFYYJ2Smz0rBwZemnL6N7nD_wPoiyY7duTNs3g9Vu8TPVESJrIB8n4b0Bjn7a7soPzujhFERjBSvzdrFeQ4SeNemQfk2TleEbd57mdkhyCHx5-hkDQeuYs9y_hpGKaB1lPz9DZiGes5iemvgoQ",
      },
    ],
    proposalItems: [
      {
        id: "ev-proposal",
        title: "테슬라 모델 Y 2주 구매",
        subtitle: "수진님이 제안했습니다.",
        time: "30분 전",
        status: "투표중",
        iconLabel: "🚗",
        iconClassName: "bg-[#FFE4F0] text-[#F26E63]",
        statusClassName: "bg-[#EEF0F5] text-[#6A7083]",
      },
    ],
  },
  {
    id: "group3",
    goalSummary: {
      category: "교육",
      title: "연 1회 온라인 강의",
      ddayLabel: "D-30일 남음",
      currentAmountKRW: 800_000,
      targetAmountKRW: 1_000_000,
      progress: 80,
      startDate: "2025.12.05",
      imageUrl:
        "https://lh3.googleusercontent.com/aida-public/AB6AXuCl_Z0X0056Po-3EoBb4GuKHM7Ql3IGrFzkyBri-A8mtuecG0rc0gnO2h5b3XFFQ4HzsZqU5NoO9MXQIT6Yh4n50XCa7dfSoi2ojWyBOYt4MwavYRmzuM6h62ENEYEbYjcUPonFu91YtjJL2tzdG2hfQP0vKTfhuiPGII6NOkK-Uyvi5Wchnws8K-935BKdSSazUmNeeUB7ayPz4uM5YRuLoK7OKizmjb5T8wmBsvfTP66_1Q5v_DxjopKVRvLBSlA9uQS8zo0NHbE",
    },
    members: [
      {
        id: "me",
        name: "나",
        role: "방장",
        imageUrl:
          "https://lh3.googleusercontent.com/aida-public/AB6AXuCGDFcMPO-k9LhT9bF9GNJ3s9KbP7T2xkyN5SjDyHqBtV1RJ3RD0OEC54Keby_lblSH34XbTcwdkL3HoZcFc_eIfk0QVXTiYcjG7B7U4RZQi-GJGsm0W33wN8YwPnsAyeEMebiVOuFgNeOkZmqw313n8RZF4kOnCqCKUeSg-oaMDfDoc6YrbDXLkuhTptrg_jp6IIBCbMczPaWLdu-wkrdOuDxDtiJMF94W_RiDSK4DaJlPATE17UITxva_pZydb3XbxpDPsDlEC2A",
      },
      {
        id: "taesoo",
        name: "태수",
        imageUrl:
          "https://lh3.googleusercontent.com/aida-public/AB6AXuAch57E2LyLbcHr68ejmiyUaMqZEvA5EgLMqrCC-3vIxOO3Al0-EP1USdPbKuzUzO1o9gS5M4A3JnYmtizKnevPyVLJLTEIAZLv1W79zqCdn6TYsPiPXSw4Yecyaorp5liRtUYIExOXBHRDmfSFCN5HcjZn_40n67l2hY0RdtmwabDXYKa0Cq4ux3-QD3cjm7EBOpjWwiCCCo4fwR-vEbV8aisvXYM9OgB2YYm95LjTQeKHIUrDgGA6JIEgWZzVrB3m4ihsBx5CnxE",
      },
      {
        id: "min",
        name: "민",
        imageUrl:
          "https://lh3.googleusercontent.com/aida-public/AB6AXuDODNqN1PnPF671DtDRNYBACuct87Cjs9s2E69Z5Gw1QVmC-KC5nE-Bu7xEaatGI8Gfnq2uteiWCcOzcUR6TR6jzxSoXvgfFl1smuF0RhHIuh1RSknT-REf2FXITXhTCYzuZ_C0Xz3mZaw3YDEPSLod_WiPi_oY05Chq-mxsUQQjabLHxSWY9k4AE_TnlVfba-Yk4rxVSwtlO09xAzwPvMR_A_CpgtYVZufJdkRiJVDI2SY2eGnYyW4kfWXFj022KjsmwB-Tmt4Ptg",
      },
    ],
    proposalItems: [
      {
        id: "edu-proposal",
        title: "데이터 분석 심화 과정 수강",
        subtitle: "태수님이 제안했습니다.",
        time: "5시간 전",
        status: "투표중",
        iconLabel: "📚",
        iconClassName: "bg-[#E8EFF8] text-[#6E7FF2]",
        statusClassName: "bg-[#EEF0F5] text-[#6A7083]",
      },
    ],
  },
];

function formatKRW(value: number) {
  return new Intl.NumberFormat("ko-KR").format(Math.round(value));
}

const GroupAccountHomePage = () => {
  const navigate = useNavigate();
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [invitedIds, setInvitedIds] = useState<string[]>([]);
  const [currentGroupIndex, setCurrentGroupIndex] = useState(0);
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const currentGroup = groups[currentGroupIndex];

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

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    setTouchEnd(e.changedTouches[0].clientX);
    handleSwipe();
  };

  const handleSwipe = () => {
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (
      (isLeftSwipe && currentGroupIndex < groups.length - 1) ||
      (isRightSwipe && currentGroupIndex > 0)
    ) {
      setIsTransitioning(true);
      setTimeout(() => {
        if (isLeftSwipe && currentGroupIndex < groups.length - 1) {
          setCurrentGroupIndex(currentGroupIndex + 1);
        }
        if (isRightSwipe && currentGroupIndex > 0) {
          setCurrentGroupIndex(currentGroupIndex - 1);
        }
        setIsTransitioning(false);
      }, 150);
    }
  };

  const handleDotClick = (index: number) => {
    if (index !== currentGroupIndex) {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentGroupIndex(index);
        setIsTransitioning(false);
      }, 150);
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 8);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const proposalItems = currentGroup.proposalItems;

  return (
    <div className="min-h-screen bg-white/80 pb-1">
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
          backgroundClass={
            isScrolled
              ? "bg-white/75 backdrop-blur-md supports-[backdrop-filter]:bg-white/65"
              : "bg-white"
          }
          borderColor={isScrolled ? "border-gray-200/70" : "border-gray-100"}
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
          <section
            className="overflow-hidden rounded-[26px] transition-all duration-300"
            style={{
              opacity: isTransitioning ? 0.5 : 1,
              transform: isTransitioning ? "translateX(8px)" : "translateX(0)",
            }}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div className="relative h-[180px]">
              <img
                src={currentGroup.goalSummary.imageUrl}
                alt={currentGroup.goalSummary.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#182133]/68 via-[#182133]/18 to-[#EDF3FA]/10" />

              <div className="absolute left-6 top-[70px] rounded-full bg-secondary px-5 py-1 text-[12px] font-bold text-gray-100">
                {currentGroup.goalSummary.category}
              </div>

              <div className="absolute inset-x-0 bottom-0 px-6 pb-5">
                <h2 className="text-[18px] font-bold tracking-[-0.04em] text-white drop-shadow-sm">
                  {currentGroup.goalSummary.title} 🍊
                </h2>
                <p className="mt-1 text-[14px] font-semibold text-white/80">
                  {currentGroup.goalSummary.ddayLabel}
                </p>
              </div>
            </div>
          </section>

          <div className="mt-4 flex justify-center gap-2">
            {groups.map((_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => handleDotClick(index)}
                className={`transition-all duration-300 ${
                  index === currentGroupIndex
                    ? "h-2 w-6 rounded-full bg-secondary"
                    : "h-2 w-2 rounded-full bg-[#D1D5E0] hover:bg-[#B4B9CC]"
                }`}
                aria-label={`그룹 ${index + 1}`}
              />
            ))}
          </div>

          <section className="mt-6 rounded-[28px] border border-[#ECECF1] bg-white px-6 py-5 shadow-[0_10px_30px_rgba(31,34,53,0.04)]">
            <p className="text-[14px] font-semibold text-[#9AA1B4]">
              현재 모인 금액
            </p>

            <div className="mt-3 flex items-end justify-between gap-3">
              <p className="text-[26px] font-extrabold tracking-[-0.04em] text-[#171C31]">
                ₩{formatKRW(currentGroup.goalSummary.currentAmountKRW)}
              </p>
              <p className="text-[18px] font-bold text-secondary">
                {currentGroup.goalSummary.progress}%
              </p>
            </div>

            <div className="mt-4 h-3 overflow-hidden rounded-full bg-[#ECEEF3]">
              <div
                className="h-full rounded-full bg-secondary"
                style={{ width: `${currentGroup.goalSummary.progress}%` }}
              />
            </div>

            <div className="mt-4 flex items-center justify-between text-[13px] font-semibold">
              <p className="text-[#B4BACC]">
                시작일 {currentGroup.goalSummary.startDate}
              </p>
              <p className="text-[#596078]">
                목표 ₩{formatKRW(currentGroup.goalSummary.targetAmountKRW)}
              </p>
            </div>
          </section>

          <section className="mt-5 flex justify-end gap-2">
            <Link
              to="/portfolio/group"
              className="flex h-7 items-center gap-1 rounded-full bg-[#F3F1FF] px-3 text-xs font-medium text-primary"
            >
              <img
                src={portfolioIcon}
                alt=""
                aria-hidden="true"
                className="h-3.5 w-3.5"
                style={{
                  filter:
                    "invert(37%) sepia(71%) saturate(1.5) hue-rotate(229deg)",
                }}
              />
              포트폴리오
            </Link>

            <Link
              to="/transfer/history"
              className="flex h-7 items-center gap-1 rounded-full bg-[#F4FAEA] px-3 text-xs font-medium text-secondary"
            >
              <img
                src={sendIcon}
                alt=""
                aria-hidden="true"
                className="h-3.5 w-3.5 object-contain"
              />
              이체 내역
            </Link>
          </section>

          <section className="mt-9">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h2 className="text-[18px] font-bold tracking-[-0.03em] text-[#20253A]">
                  함께하는 멤버
                </h2>
                <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[#E8EBF3] px-1.5 text-[12px] font-bold text-[#6A7083]">
                  {currentGroup.members.length}
                </span>
              </div>

              <button
                type="button"
                onClick={openInviteModal}
                className="text-[15px] font-bold text-primary active:opacity-70"
              >
                초대하기 +
              </button>
            </div>

            <div className="flex items-start justify-between gap-6">
              {currentGroup.members.map((member) => (
                <div
                  key={member.id}
                  className="flex min-w-0 flex-1 flex-col items-center"
                >
                  <div
                    className={`relative h-16 w-16 ${
                      member.role
                        ? "rounded-full ring-[3px] ring-primary/80 ring-offset-2 ring-offset-white"
                        : ""
                    }`}
                  >
                    <img
                      src={member.imageUrl}
                      alt={member.name}
                      className="h-full w-full rounded-full object-cover"
                    />
                    {member.role ? (
                      <span className="absolute bottom-0 left-1/2 flex -translate-x-1/2 translate-y-1/2 items-center whitespace-nowrap rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold leading-none text-white shadow-[0_6px_14px_rgba(143,136,241,0.28)]">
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
                    {item.title.charAt(0)}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <p className="truncate text-[15px] font-bold text-[#3A4053]">
                        {item.title}
                      </p>
                      <p className="shrink-0 text-[13px] font-semibold text-[#B1B6C6]">
                        {item.time}
                      </p>
                    </div>
                    <p className="mt-1 text-[12px] font-semibold text-[#B1B6C6]">
                      {item.subtitle}
                    </p>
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
              className="h-[46px] w-[174px] rounded-full bg-primary px-0 text-[17px] text-white shadow-[0_16px_28px_rgba(143,136,241,0.36)]"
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
