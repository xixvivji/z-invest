import { create } from "zustand";

export type NotificationItem = {
  id: string;
  title: string;
  body: string;
  link: string;
  read: boolean;
  createdAt: number;
  category: "GROUP" | "VOTE" | "ALERT" | "NOTICE";
};

type NotificationState = {
  notifications: NotificationItem[];
  panelOpen: boolean;
  addNotification: (item: Omit<NotificationItem, "read" | "createdAt">) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  togglePanel: () => void;
  closePanel: () => void;
};

function categorize(title: string, body: string): NotificationItem["category"] {
  const text = `${title} ${body}`.toLowerCase();
  if (text.includes("초대") || text.includes("invite") || text.includes("모임"))
    return "GROUP";
  if (text.includes("투표") || text.includes("vote") || text.includes("투자"))
    return "VOTE";
  if (
    text.includes("해산") ||
    text.includes("취소") ||
    text.includes("거절") ||
    text.includes("cancel")
  )
    return "ALERT";
  return "NOTICE";
}

const DEDUP_WINDOW_MS = 3000;

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  panelOpen: false,

  addNotification: (item) => {
    const now = Date.now();
    const existing = get().notifications;

    const isDuplicate = existing.some(
      (n) =>
        n.title === item.title &&
        n.body === item.body &&
        now - n.createdAt < DEDUP_WINDOW_MS,
    );
    if (isDuplicate) return;

    const category = item.category ?? categorize(item.title, item.body);
    set((state) => ({
      notifications: [
        {
          ...item,
          category,
          read: false,
          createdAt: now,
        },
        ...state.notifications,
      ].slice(0, 100),
    }));
  },

  markAsRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n,
      ),
    })),

  markAllAsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    })),

  togglePanel: () => set((state) => ({ panelOpen: !state.panelOpen })),
  closePanel: () => set({ panelOpen: false }),
}));
