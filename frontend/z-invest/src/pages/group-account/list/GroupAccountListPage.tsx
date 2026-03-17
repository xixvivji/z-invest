import { useNavigate } from "react-router-dom";
import { Header } from "@/widgets/header/Header";

type GroupRole = "방장" | "멤버";
type GroupVisual = "photo" | "stock" | "travel";

interface ProfileSummary {
  name: string;
  subtitle: string;
  imageUrl: string;
}

interface GroupItem {
  id: string;
  title: string;
  role: GroupRole;
  members: number;
  deadline: string;
  imageUrl?: string;
  emoji?: string;
  visual: GroupVisual;
  showActions: boolean;
}

const profileSummary: ProfileSummary = {
  name: "김나영",
  subtitle: "3개의 그룹에서 활동 중",
  imageUrl:
    "https://lh3.googleusercontent.com/aida-public/AB6AXuCb1BLuhKJYvtNkhu1GgEFtgkjd6klUtCqUJXOrrNAJKL7NzTpx8FMLG06l1GFvPGYBl4lSeAMJZFCG1bv1iea5DxxqgKAYhEAQTQ6HxtUwsIXn58Y2rInwpuA7yAt_6fKAYKxAUot-S1Andg9nbMWwS-xf65yzFBTv478QYjLhqEkzHrH_f_rbYP9Tn0Pb5-e2TMouxz6VBEiuGxaDMz4ScjwwoJxSfdPcKpS1NkaSnGbhPAfRS_vbZq3zAsOxJTohCM4zOxPO-9c",
};

const groupItems: GroupItem[] = [
  {
    id: "jeju",
    title: "제주도 푸른밤 여행",
    role: "방장",
    members: 4,
    deadline: "D-45일",
    imageUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBsfVzJBJ3O83Lj5LRwlyNbDXOy215YJvsA_CDySJxMLE2rnZbS7UwyX75gxoY5ejgzAmQTqKCiWaFsLjkDWKmF2BnvprnAURfZ3uZVyanlrOuvOerPFNiZIf1v2ds6UzzlzBJBEdK0j9ftX8j_XVAZ8Aree2nLeQQJ20uNqZIMnTaGwX6w0lk_5yd3Nlsv689Zu4xll0bRrR9u48dbmZvzuF9swFopU6LlBpZ2UNvoiiU_D7ZwDNqcEFLn0Ic3BP_KskuROQMFluc",
    emoji: "🍊",
    visual: "photo",
    showActions: true,
  },
  {
    id: "apple",
    title: "애플 주주 모임",
    role: "방장",
    members: 12,
    deadline: "D-120일",
    emoji: "🍎",
    visual: "stock",
    showActions: true,
  },
  {
    id: "europe",
    title: "유럽 배낭여행 적금",
    role: "멤버",
    members: 3,
    deadline: "D-120일",
    visual: "travel",
    showActions: false,
  },
];

function PencilIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-[13px] w-[13px]"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-[13px] w-[13px]"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
    </svg>
  );
}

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

function StockVisualIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      className="h-9 w-9"
      fill="none"
      stroke="#9DA4B5"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="32" cy="32" r="20" />
      <path d="M32 12v40" />
      <path d="M32 32h20" />
    </svg>
  );
}

function PlaneVisualIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      className="h-9 w-9"
      fill="#A5ABBA"
    >
      <path d="M35.5 6.5a4 4 0 0 0-7 0v14.8L13.7 31a4.5 4.5 0 0 0 2.5 8.2h12.3v11.3l-5.6 4.1a2.7 2.7 0 0 0 1.6 4.9h15a2.7 2.7 0 0 0 1.6-4.9l-5.6-4.1V39.2h12.3a4.5 4.5 0 0 0 2.5-8.2l-14.8-9.7Z" />
    </svg>
  );
}

function GroupMedia({ group }: { group: GroupItem }) {
  if (group.visual === "photo" && group.imageUrl) {
    return (
      <img
        src={group.imageUrl}
        alt={group.title}
        className="h-[72px] w-[72px] rounded-[22px] object-cover"
      />
    );
  }

  return (
    <div className="flex h-[72px] w-[72px] items-center justify-center rounded-[22px] bg-[#E3E6EE]">
      {group.visual === "stock" ? <StockVisualIcon /> : <PlaneVisualIcon />}
    </div>
  );
}

function ActionChip({
  label,
  tone = "default",
}: {
  label: string;
  tone?: "default" | "danger";
}) {
  const baseClassName =
    "inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2 text-[11px] font-medium tracking-[-0.02em]";
  const toneClassName =
    tone === "danger"
      ? "bg-[#FFF1F0] text-[#EB6155]"
      : "bg-[#F5F6FA] text-[#565D70]";

  return (
    <button type="button" className={`${baseClassName} ${toneClassName}`}>
      {tone === "danger" ? <TrashIcon /> : <PencilIcon />}
      <span>{label}</span>
    </button>
  );
}

function GroupCard({ group }: { group: GroupItem }) {
  return (
    <article className="rounded-[30px] border border-[#E6E8EE] bg-white px-4 py-4 shadow-[0_2px_10px_rgba(31,36,53,0.04)]">
      <div className="flex items-center gap-3">
        <GroupMedia group={group} />

        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#F0EEFF] px-2 py-1 text-[10px] font-medium text-[#8D84F4]">
                  {group.role}
                </span>
                <h3 className="truncate text-[14px] font-semibold tracking-[-0.02em] text-[#2B3040]">
                  {group.title}
                  {group.emoji ? ` ${group.emoji}` : ""}
                </h3>
              </div>

              <p className="mt-2 text-[11px] font-medium text-[#8B92A3]">
                멤버 {group.members}명 • {group.deadline}
              </p>
            </div>

            <button
              type="button"
              className="mt-1 text-[#A8AEBC]"
              aria-label={`${group.title} 상세 보기`}
            >
              <ChevronRightIcon />
            </button>
          </div>

          {group.showActions ? (
            <div className="mt-4 flex flex-nowrap gap-1.5 overflow-hidden">
              <ActionChip label="수정" />
              <ActionChip label="통장 관리" />
              <ActionChip label="삭제" tone="danger" />
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}

const GroupAccountListPage = () => {
  const navigate = useNavigate();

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

      <main className="mx-auto w-full max-w-[360px] px-4 pb-5 pt-[72px]">
        <section className="flex items-center gap-4 py-3">
          <div className="h-16 w-16 overflow-hidden rounded-full border border-[#D8DBE3] bg-white">
            <img
              src={profileSummary.imageUrl}
              alt={profileSummary.name}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="min-w-0">
            <p className="text-[17px] font-semibold tracking-[-0.02em] text-[#1F2435]">
              {profileSummary.name}
            </p>
            <p className="mt-1 text-[11px] font-medium text-[#7B8192]">
              {profileSummary.subtitle}
            </p>
          </div>
        </section>

        <section className="mt-4 space-y-7">
          <div>
            <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-[#1F2435]">
              내 그룹 리스트
            </h2>
          </div>

          <div className="space-y-7">
            {groupItems.map((group) => (
              <GroupCard key={group.id} group={group} />
            ))}
          </div>

          <button
            type="button"
            onClick={() => navigate("/group-account/create")}
            className="flex w-full flex-col items-center justify-center gap-4 rounded-[30px] border-2 border-dashed border-[#D8D4F7] bg-transparent px-6 py-8 text-[#8B84F4]"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F0EEFF]">
              <PlusIcon />
            </div>
            <span className="text-[14px] font-medium">새 그룹 만들기</span>
          </button>
        </section>
      </main>
    </div>
  );
};

export default GroupAccountListPage;
