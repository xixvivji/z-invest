import axios from "axios";

const base = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api", // 환경변수 우선, 없으면 /api
  timeout: 10000,
});

// 요청 인터셉터: accessToken이 있으면 Authorization 헤더 자동 추가
base.interceptors.request.use(
  (config) => {
    const accessToken = localStorage.getItem("accessToken");
    if (accessToken) {
      config.headers = config.headers || {};
      config.headers["Authorization"] = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// 응답 인터셉터: 401 응답 시 만료된 토큰 제거 후 로그인 페이지로 이동
base.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      const pathname = window.location.pathname;
      const isAuthPage =
        pathname === "/login" ||
        pathname === "/admin/login" ||
        pathname === "/";

      if (!isAuthPage) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  },
);

export default base;
