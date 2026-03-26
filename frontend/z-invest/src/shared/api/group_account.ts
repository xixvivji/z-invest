import base from "./base";

export interface GroupAccountsPersonalAccount {
  accountNo: string;
  accountName: string;
  accountType: string;
  currency: string | Record<string, unknown>;
}

export interface GroupAccountSummary {
  groupId: number;
  groupName: string;
  leaderUserKey: string;
  stockAccountNumber: string;
  stockAccountName: string;
  groupImageUrl?: string | null;
  endDate?: string | null;
  cashBalance: number;
  status: string;
  createdAt: string;
}

export interface GroupAccountsResponse {
  personal: Partial<GroupAccountsPersonalAccount>;
  groups: GroupAccountSummary[];
}

export interface GroupHomeMember {
  appUserId: number;
  userKey: string;
  userId: string;
  name: string;
  displayName?: string | null;
  role: string;
  avatarUrl?: string | null;
}

export interface GroupHomeProposal {
  voteId: number;
  title: string;
  stockCode: string;
  stockName: string;
  amount: number;
  orderType: "MARKET" | "LIMIT";
  limitPrice: number | null;
  status: string;
  proposerUserKey: string;
  agreedCount: number;
  pendingCount: number;
  totalMembers: number;
  createdAt: string;
  completedAt: string | null;
}

export interface GroupInvestVoteSummary {
  voteId: number;
  title: string;
  stockCode: string;
  stockName: string;
  amount: number;
  orderType: "MARKET" | "LIMIT";
  limitPrice: number | null;
  status: string;
  proposerUserKey: string;
  agreedCount: number;
  pendingCount: number;
  totalMembers: number;
  createdAt: string;
  completedAt: string | null;
}

export interface GroupHoldingSummary {
  stockCode: string;
  stockName: string;
  quantity: number;
  averagePrice: number;
  currentPrice: number;
  evaluationAmount: number;
  purchaseAmount: number;
  profitLoss: number;
  profitRate: number;
  changePrice: number;
  changeRate: number;
  changeDirection: string;
  executionCount: number;
}

export interface GroupHomeResponse {
  groupId: number;
  groupName: string;
  leaderUserKey: string;
  stockAccountNumber: string;
  stockAccountName: string;
  groupImageUrl?: string | null;
  category?: string | null;
  targetAmount?: number | null;
  memberContribution?: number | null;
  endDate?: string | null;
  cashBalance: number;
  totalStockPurchaseAmount: number;
  totalStockEvaluationAmount: number;
  totalAssetAmount: number;
  memberCount: number;
  leader: boolean;
  status: string;
  createdAt: string;
  members: GroupHomeMember[];
  recentProposals: GroupHomeProposal[];
  holdings: GroupHoldingSummary[];
  hasVoteHistory: boolean;
}

export interface CreateGroupRequest {
  leaderUserKey: string;
  groupName: string;
  category?: string;
  targetAmount?: number;
  memberContribution?: number;
  endDate?: string;
  imageKey?: string | null;
  inviteeUserIds?: string[];
}

export interface CreateGroupResponse {
  id: number;
  groupName: string;
  leaderUserKey: string;
  stockAccountNumber: string;
  stockAccountName: string;
  groupImageUrl?: string | null;
  category?: string | null;
  targetAmount?: number | null;
  memberContribution?: number | null;
  endDate?: string | null;
  cashBalance: number;
  status: string;
  createdAt: string;
}

export interface CreateGroupInvestVoteRequest {
  userKey: string;
  title: string;
  stockCode: string;
  stockName: string;
  amount: number;
  orderType: "MARKET" | "LIMIT";
  limitPrice?: number | null;
  reason?: string;
}

export interface CreateGroupInvestVoteResponse {
  voteId: number;
  groupId: number;
  title: string;
  stockCode: string;
  stockName: string;
  amount: number;
  orderType: "MARKET" | "LIMIT";
  limitPrice: number | null;
  status: string;
}

export interface GroupVoteMemberStatus {
  userKey: string;
  userId: string;
  name: string;
  displayName?: string | null;
  role: string;
  voteStatus: string;
}

export interface GroupVoteDetailResponse {
  voteId: number;
  groupId: number;
  title: string;
  stockCode: string;
  stockName: string;
  amount: number;
  orderType: "MARKET" | "LIMIT";
  limitPrice: number | null;
  reason: string;
  proposerUserKey: string;
  status: string;
  totalMembers: number;
  agreedCount: number;
  rejectedCount: number;
  pendingCount: number;
  createdAt: string;
  completedAt: string | null;
  members: GroupVoteMemberStatus[];
}

export interface GroupVoteRequest {
  userKey: string;
  agreed: boolean;
}

export interface GroupVoteConfirmRequest {
  userKey: string;
  confirmed: boolean;
}

export interface GroupFundRequest {
  userKey: string;
  amount: number;
}

export interface GroupFundResponse {
  groupId: number;
  stockAccountNumber: string;
  fundedAmount: number;
  cashBalance: number;
}

export interface GroupImagePresignResponse {
  presignedPutUrl: string;
  s3Key: string;
}

export interface GroupImageUpdateRequest {
  leaderUserKey: string;
  imageKey: string;
}

export interface GroupImageUpdateResponse {
  groupId: number;
  groupImageKey: string;
  groupImageUrl: string | null;
}

export interface GroupInviteCandidateResponse {
  appUserId: number;
  userKey: string;
  userId: string;
  name: string;
  handle: string;
  avatarUrl: string | null;
}

export interface GroupInviteRequest {
  leaderUserKey: string;
  inviteeUserId: string;
}

export interface GroupInvitationGroup {
  id: number;
  groupName: string;
  stockAccountNumber: string;
}

export interface GroupInvitationResponse {
  id: number;
  inviteeUserId: string;
  status: string;
  createdAt: string;
  group: GroupInvitationGroup;
}

export interface GroupSentInvitationResponse {
  id: number;
  inviteeUserId: string;
  inviteeName: string;
  inviteeHandle: string;
  inviteeAvatarUrl: string | null;
  status: string;
  createdAt: string;
}

export interface GroupInvitationActionRequest {
  userKey: string;
}

export interface GroupInvitationCancelRequest {
  leaderUserKey: string;
}

export interface GroupDissolutionVoteMember {
  userKey: string;
  userId: string;
  name: string;
  displayName?: string | null;
  role: string;
  voteStatus: string;
}

export interface GroupDissolutionVoteDetailResponse {
  voteId: number;
  groupId: number;
  groupName: string;
  status: string;
  deadline: string;
  totalMembers: number;
  agreedCount: number;
  rejectedCount: number;
  pendingCount: number;
  createdAt: string;
  completedAt: string | null;
  members: GroupDissolutionVoteMember[];
}

export interface GroupDissolutionRequest {
  leaderUserKey: string;
  deadlineDays: number;
}

export interface GroupDissolutionVoteRequest {
  userKey: string;
  agreed: boolean;
}

export async function getGroupAccounts(
  userKey: string,
): Promise<GroupAccountsResponse> {
  const { data } = await base.get<GroupAccountsResponse>("group/accounts", {
    params: { userKey },
  });
  return data;
}

export async function getGroupHome(
  groupId: number,
  userKey: string,
): Promise<GroupHomeResponse> {
  const { data } = await base.get<GroupHomeResponse>(`group/${groupId}`, {
    params: { userKey },
  });
  return data;
}

export async function createGroup(
  payload: CreateGroupRequest,
): Promise<CreateGroupResponse> {
  const { data } = await base.post<CreateGroupResponse>("group", payload);
  return data;
}

export async function createGroupInvestVote(
  groupId: number,
  payload: CreateGroupInvestVoteRequest,
): Promise<CreateGroupInvestVoteResponse> {
  const { data } = await base.post<CreateGroupInvestVoteResponse>(
    `group/${groupId}/invest`,
    payload,
  );
  return data;
}

export async function getGroupVoteDetail(
  voteId: number,
): Promise<GroupVoteDetailResponse> {
  const { data } = await base.get<GroupVoteDetailResponse>(
    `group/invest-vote/${voteId}`,
  );
  return data;
}

export async function getGroupInvestVotes(
  groupId: number,
): Promise<GroupInvestVoteSummary[]> {
  const { data } = await base.get<GroupInvestVoteSummary[]>(
    `group/${groupId}/invest-votes`,
  );
  return data;
}

export async function voteGroupInvest(
  voteId: number,
  payload: GroupVoteRequest,
): Promise<{ message: string }> {
  const { data } = await base.post<{ message: string }>(
    `group/invest-vote/${voteId}`,
    payload,
  );
  return data;
}

export async function confirmGroupInvestVote(
  voteId: number,
  payload: GroupVoteConfirmRequest,
): Promise<{ message: string }> {
  const { data } = await base.post<{ message: string }>(
    `group/invest-vote/${voteId}/confirm`,
    payload,
  );
  return data;
}

export async function fundGroupAccount(
  groupId: number,
  payload: GroupFundRequest,
): Promise<GroupFundResponse> {
  const { data } = await base.post<GroupFundResponse>(
    `group/${groupId}/fund`,
    payload,
  );
  return data;
}

export async function getGroupImagePresignedUrl(
  fileName: string,
  contentType: string,
): Promise<GroupImagePresignResponse> {
  const { data } = await base.post<GroupImagePresignResponse>(
    "group/me/image/presigned",
    { fileName, contentType },
  );
  return data;
}

export async function updateGroupImage(
  groupId: number,
  payload: GroupImageUpdateRequest,
): Promise<GroupImageUpdateResponse> {
  const { data } = await base.post<GroupImageUpdateResponse>(
    `group/${groupId}/image`,
    payload,
  );
  return data;
}

export async function getGroupInviteCandidates(
  query?: string,
): Promise<GroupInviteCandidateResponse[]> {
  const { data } = await base.get<GroupInviteCandidateResponse[]>(
    "group/invite-candidates",
    {
      params: query ? { query } : undefined,
    },
  );
  return data;
}

export async function inviteGroupMember(
  groupId: number,
  payload: GroupInviteRequest,
): Promise<{ result?: string }> {
  const { data } = await base.post<{ result?: string }>(
    `group/${groupId}/invite`,
    payload,
  );
  return data;
}

export async function getGroupInvitations(
  userId: string,
): Promise<GroupInvitationResponse[]> {
  const { data } = await base.get<GroupInvitationResponse[]>(
    "group/invitations",
    {
      params: { userId },
    },
  );
  return data;
}

export async function getPendingSentGroupInvitations(
  groupId: number,
  leaderUserKey: string,
): Promise<GroupSentInvitationResponse[]> {
  const { data } = await base.get<GroupSentInvitationResponse[]>(
    `group/${groupId}/sent-invitations`,
    {
      params: { leaderUserKey },
    },
  );
  return data;
}

export async function acceptGroupInvitation(
  invitationId: number,
  payload: GroupInvitationActionRequest,
): Promise<{ result?: string }> {
  const { data } = await base.post<{ result?: string }>(
    `group/invitations/${invitationId}/accept`,
    payload,
  );
  return data;
}

export async function rejectGroupInvitation(
  invitationId: number,
  payload: GroupInvitationActionRequest,
): Promise<{ result?: string }> {
  const { data } = await base.post<{ result?: string }>(
    `group/invitations/${invitationId}/reject`,
    payload,
  );
  return data;
}

export async function cancelGroupInvitation(
  invitationId: number,
  payload: GroupInvitationCancelRequest,
): Promise<{ result?: string }> {
  const { data } = await base.post<{ result?: string }>(
    `group/invitations/${invitationId}/cancel`,
    payload,
  );
  return data;
}

export async function proposeGroupDissolution(
  groupId: number,
  payload: GroupDissolutionRequest,
): Promise<{ id?: number }> {
  const { data } = await base.post<{ id?: number }>(
    `group/${groupId}/dissolve`,
    payload,
  );
  return data;
}

export async function getGroupDissolutionVoteDetail(
  groupId: number,
  userKey: string,
): Promise<GroupDissolutionVoteDetailResponse> {
  const { data } = await base.get<GroupDissolutionVoteDetailResponse>(
    `group/${groupId}/dissolution-vote`,
    {
      params: { userKey },
    },
  );
  return data;
}

export async function voteGroupDissolution(
  voteId: number,
  payload: GroupDissolutionVoteRequest,
): Promise<{ result?: string }> {
  const { data } = await base.post<{ result?: string }>(
    `group/vote/${voteId}`,
    payload,
  );
  return data;
}
