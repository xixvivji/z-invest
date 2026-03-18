import { InviteMembersModal } from "@/features/invite-members/ui/InviteMembersModal";
import type { InviteFriendItem } from "@/pages/group-account/shared/groupAccountInviteMock";

interface GroupAccountWidgetProps {
  open: boolean;
  friends: InviteFriendItem[];
  invitedIds: string[];
  onToggleInvite: (friendId: string) => void;
  onClose: () => void;
}

export function GroupAccountWidget(props: GroupAccountWidgetProps) {
  // 필요한 위젯 조합 및 추가 UI 작성
  return <InviteMembersModal {...props} />;
}
