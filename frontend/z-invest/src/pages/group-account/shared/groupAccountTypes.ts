export interface InviteFriendItem {
  id: string;
  name: string;
  handle: string;
  avatarUrl: string | null;
}

export interface SentInviteItem {
  invitationId: number;
  id: string;
  name: string;
  handle: string;
  avatarUrl: string | null;
}
