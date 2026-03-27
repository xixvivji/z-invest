export function normalizeNotificationLink(link: string): string {
  if (!link) {
    return "/";
  }

  if (typeof window === "undefined") {
    return link;
  }

  try {
    const normalized = new URL(link, window.location.origin);
    if (normalized.origin !== window.location.origin) {
      return normalized.href;
    }
    return `${normalized.pathname}${normalized.search}${normalized.hash}` || "/";
  } catch {
    return link.startsWith("/") ? link : `/${link}`;
  }
}

export function isExternalNotificationLink(link: string): boolean {
  if (!link || typeof window === "undefined") {
    return false;
  }

  try {
    return new URL(link, window.location.origin).origin !== window.location.origin;
  } catch {
    return false;
  }
}
