import axios from "axios";

// API 서버 base URL (환경에 맞게 수정)
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://192.168.100.129:8080";

// SSAFY 로그인 URL 반환
export async function getSsafyLoginUrl() {
  const res = await axios.get(`${API_BASE_URL}/api/v1/auth/ssafy/authorize`);
  return res.data.redirectUrl as string;
}

// Access Token 갱신 (Refresh)
export async function refreshAccessToken(refreshToken: string) {
  const res = await axios.post(`${API_BASE_URL}/api/v1/auth/refresh`, {
    refreshToken,
  });
  return res.data as {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
    userId: number;
    email: string;
    name: string;
  };
}

// 현재 로그인 사용자 정보 조회 (JWT 필요)
export async function getMe(accessToken: string) {
  const res = await axios.get(`${API_BASE_URL}/api/v1/auth/me`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
  return res.data;
}

// SSAFY OAuth 콜백 파싱 (프론트엔드 URL 해시 파라미터에서 토큰 추출)
export function parseAuthCallbackHash(hash: string) {
  // hash: #access_token=...&refresh_token=...&expires_in=...
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  return {
    accessToken: params.get("access_token"),
    refreshToken: params.get("refresh_token"),
    expiresIn: params.get("expires_in"),
  };
}
