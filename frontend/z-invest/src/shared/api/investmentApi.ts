import base from "./base";

export interface InvestmentTestResult {
  riskPreference: number;
  longTermInvestment: number;
  techAffinity: number;
  dividendPreference: number;
  marketSensitivity: number;
  socialContribution: number;
  personaName: string;
  personaDescription: string;
}

export const investmentApi = {
  getQuestions: async () => {
    const response = await base.get("/v1/investment-test/questions");
    return response.data;
  },

  saveResult: async (result: InvestmentTestResult) => {
    const response = await base.post("/v1/investment-test/result", result);
    return response.data;
  },

  getMyPropensity: async (): Promise<InvestmentTestResult | null> => {
    const response = await base.get<InvestmentTestResult>("/v1/investment-test/me");
    if (!response.data || response.status === 204) return null;
    return response.data;
  },
};
