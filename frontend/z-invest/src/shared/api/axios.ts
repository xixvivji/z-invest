import axios from "axios";

const axiosInstance = axios.create({
  // baseURL: "/api", // 필요시 주석 해제 및 설정
  // timeout: 10000,
});

export default axiosInstance;
