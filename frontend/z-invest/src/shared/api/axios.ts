import axios from "axios";

// 환경변수에서 API 서버 baseURL을 읽어옴 (VITE_API_BASE_URL)
const baseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

const axiosInstance = axios.create({
  baseURL,
  timeout: 10000,
});

// 요청 인터셉터: accessToken이 있으면 Authorization 헤더 자동 추가
axiosInstance.interceptors.request.use(
  (config) => {
    // localStorage 또는 sessionStorage에서 accessToken을 읽어옴
    const accessToken = localStorage.getItem("accessToken");
    if (accessToken) {
      config.headers = config.headers || {};
      config.headers["Authorization"] = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

export default axiosInstance;
