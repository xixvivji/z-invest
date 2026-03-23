import axios from 'axios';

const API_BASE_URL = '/api/v1/investment-test';

// 이 인터페이스가 명확하게 export 되어야 합니다.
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
  // 질문 목록 조회
  getQuestions: async () => {
    const response = await axios.get(`${API_BASE_URL}/questions`);
    return response.data;
  },

  // 결과 저장
  saveResult: async (result: InvestmentTestResult) => {
    const response = await axios.post(`${API_BASE_URL}/result`, result);
    return response.data;
  },
  
  // 내 성향 조회
  getMyPropensity: async () => {
    const response = await axios.get(`${API_BASE_URL}/me`);
    return response.data;
  }
};
