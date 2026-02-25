import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type RootStackParamList = {
  Tabs: undefined;
  TradeStack: { ticker: string } | undefined;
  GroupStack: undefined;
};

export type TabParamList = {
  Feed: NavigatorScreenParams<FeedStackParamList> | undefined;
  Portfolio: undefined;
  Group: undefined;
  AI: undefined;
  My: undefined;
};

export type TradeStackParamList = {
  TradeAmount: { ticker: string };
  TradeConfirm: { ticker: string; amountKRW: number };
  TradeComplete: { orderId: string };
};

export type GroupStackParamList = {
  GroupHome: undefined;
  GroupDetail: { groupId: string };
  ProposalCreate: { groupId: string };
  ProposalDetail: { groupId: string; proposalId: string };
};

export type FeedStackParamList = {
  FeedHome: undefined;
  Detail: { ticker?: string } | undefined;
};

export type RootStackScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<
  RootStackParamList,
  T
>;
export type TabScreenProps<T extends keyof TabParamList> = BottomTabScreenProps<TabParamList, T>;
export type TradeStackScreenProps<T extends keyof TradeStackParamList> = NativeStackScreenProps<
  TradeStackParamList,
  T
>;
export type GroupStackScreenProps<T extends keyof GroupStackParamList> = NativeStackScreenProps<
  GroupStackParamList,
  T
>;
export type FeedStackScreenProps<T extends keyof FeedStackParamList> = NativeStackScreenProps<
  FeedStackParamList,
  T
>;
