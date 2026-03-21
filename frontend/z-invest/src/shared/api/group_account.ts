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
  cashBalance: number;
  status: string;
  createdAt: string;
}

export interface GroupAccountsResponse {
  personal: Partial<GroupAccountsPersonalAccount>;
  groups: GroupAccountSummary[];
}

export interface GroupHomeMember {
  userKey: string;
  userId: string;
  name: string;
  role: string;
}

export interface GroupHomeProposal {
  voteId: number;
  title: string;
  stockCode: string;
  stockName: string;
  amount: number;
  status: string;
  proposerUserKey: string;
  agreedCount: number;
  pendingCount: number;
  totalMembers: number;
  createdAt: string;
  completedAt: string | null;
}

export interface GroupHomeResponse {
  groupId: number;
  groupName: string;
  leaderUserKey: string;
  stockAccountNumber: string;
  stockAccountName: string;
  cashBalance: number;
  memberCount: number;
  leader: boolean;
  status: string;
  createdAt: string;
  members: GroupHomeMember[];
  recentProposals: GroupHomeProposal[];
}

export interface CreateGroupRequest {
  leaderUserKey: string;
  groupName: string;
}

export interface CreateGroupResponse {
  id: number;
  groupName: string;
  leaderUserKey: string;
  stockAccountNumber: string;
  stockAccountName: string;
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
  reason?: string;
}

export interface CreateGroupInvestVoteResponse {
  voteId: number;
  groupId: number;
  title: string;
  stockCode: string;
  stockName: string;
  amount: number;
  status: string;
}

export interface GroupVoteMemberStatus {
  userKey: string;
  userId: string;
  name: string;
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
