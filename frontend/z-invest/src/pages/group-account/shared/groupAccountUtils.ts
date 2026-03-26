export function formatKRW(value: number) {
  return new Intl.NumberFormat("ko-KR").format(Math.max(0, Math.round(value)));
}

export function formatDate(value: string | null | undefined) {
  if (!value) {
    return "-";
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(parsed);
}

export function formatDateTime(value: string | null | undefined) {
  if (!value) {
    return "-";
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
}

export function formatAccountNumber(value: string | null | undefined) {
  if (!value) {
    return "-";
  }

  const digitsOnly = value.replace(/\D/g, "");
  if (!digitsOnly) {
    return value;
  }

  const segmentLengths = [3, 3, 7, 3];
  const segments: string[] = [];
  let cursor = 0;

  for (const length of segmentLengths) {
    const segment = digitsOnly.slice(cursor, cursor + length);
    if (!segment) {
      break;
    }

    segments.push(segment);
    cursor += length;
  }

  const remaining = digitsOnly.slice(cursor);
  if (remaining) {
    segments.push(remaining);
  }

  return segments.join("-");
}

export function getGroupStatusLabel(status: string) {
  switch (status) {
    case "ACTIVE":
      return "운영 중";
    case "DISSOLVING":
      return "해산 투표 중";
    case "DISSOLVED":
      return "해산 완료";
    default:
      return status;
  }
}

export function getGroupRoleLabel(role: string) {
  return role === "LEADER" ? "방장" : "멤버";
}

export function getProposalStatusLabel(status: string) {
  switch (status) {
    case "IN_PROGRESS":
      return "투표 중";
    case "AWAITING_EXECUTION_CONFIRM":
      return "최종 확정 대기";
    case "EXECUTED":
      return "매수 완료";
    case "REJECTED":
      return "거절됨";
    case "CANCELED":
      return "취소됨";
    default:
      return status;
  }
}

export function getVoteStatusLabel(status: string) {
  switch (status) {
    case "APPROVED":
      return "찬성";
    case "REJECTED":
      return "반대";
    case "PENDING":
      return "대기 중";
    default:
      return status;
  }
}

export function getInitials(name: string) {
  const trimmed = name.trim();
  return trimmed ? trimmed.slice(0, 2).toUpperCase() : "?";
}

export function getDaysUntil(dateStr: string | null | undefined): number | null {
  if (!dateStr) return null;
  const target = new Date(dateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}
