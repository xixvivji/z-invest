import base from "@/shared/api/base";
import type { ApiResponse } from "@/shared/type/api";

export interface PortfolioSummaryResponse {
  holdingCount: number;
  availableCash: number;
  orderableCash: number;
  totalEvaluationAmount: number;
  totalPurchaseAmount: number;
  totalAssetAmount: number;
  totalProfitLoss: number;
  totalProfitRate: number;
}

export interface PortfolioChartPoint {
  label: string;
  assetAmount: number;
  profitRate: number;
}

export interface PortfolioAllocationItem {
  label: string;
  amount: number;
  percent: number;
}

export interface PortfolioDashboardHoldingItem {
  stockCode: string;
  stockName: string;
  quantity: number;
  evaluationAmount: number;
  profitRate: number;
  changeDirection: string;
}

export interface PortfolioGroupPortfolioCard {
  groupId: number;
  groupName: string;
  stockAccountNumber: string;
  cashBalance: number;
  memberCount: number;
  status: string;
}

export interface PortfolioDashboardResponse {
  summary: PortfolioSummaryResponse;
  chartPoints: PortfolioChartPoint[];
  allocations: PortfolioAllocationItem[];
  topHoldings: PortfolioDashboardHoldingItem[];
  groupPortfolios: PortfolioGroupPortfolioCard[];
}

export const getPortfolioDashboard = async (): Promise<PortfolioDashboardResponse> => {
  const { data } = await base.get<ApiResponse<PortfolioDashboardResponse>>(
    "v1/portfolio/dashboard",
  );

  return data.data;
};

export const getPublicPortfolioSummary = async (
  appUserId: number,
): Promise<PortfolioSummaryResponse> => {
  const { data } = await base.get<ApiResponse<PortfolioSummaryResponse>>(
    `v1/profiles/${appUserId}/portfolio/summary`,
  );

  return data.data;
};

export const getPublicPortfolioDashboard = async (
  appUserId: number,
): Promise<PortfolioDashboardResponse> => {
  const { data } = await base.get<ApiResponse<PortfolioDashboardResponse>>(
    `v1/profiles/${appUserId}/portfolio/dashboard`,
  );

  return data.data;
};
