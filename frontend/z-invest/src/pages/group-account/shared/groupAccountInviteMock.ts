export interface InviteFriendItem {
  id: string;
  name: string;
  handle: string;
  avatarUrl: string | null;
}

export const groupAccountInviteFriends: InviteFriendItem[] = [
  {
    id: "f1",
    name: "김민준",
    handle: "@mj_kim99",
    avatarUrl: "https://i.pravatar.cc/120?img=45",
  },
  {
    id: "f2",
    name: "이지은",
    handle: "@jieun_lee",
    avatarUrl: "https://i.pravatar.cc/120?img=31",
  },
  {
    id: "f3",
    name: "박서준",
    handle: "@seojun_park",
    avatarUrl: "https://i.pravatar.cc/120?img=52",
  },
  {
    id: "f4",
    name: "최유리",
    handle: "@yuri_choi",
    avatarUrl: "https://i.pravatar.cc/120?img=37",
  },
  {
    id: "f5",
    name: "강다니엘",
    handle: "@kang_d",
    avatarUrl: null,
  },
];
