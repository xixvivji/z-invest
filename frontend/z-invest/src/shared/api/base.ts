import axios, { type InternalAxiosRequestConfig } from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";
const ACCESS_TOKEN_KEY = "accessToken";
const REFRESH_TOKEN_KEY = "refreshToken";

type RefreshTokenResponse = {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  userId: number;
  email: string;
  name: string;
};

type RetryableRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
};

let refreshRequest: Promise<string | null> | null = null;

const base = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

const refreshClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

const clearStoredTokens = () => {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
};

const isAuthPage = () => {
  const pathname = window.location.pathname;

  return (
    pathname === "/login" ||
    pathname === "/admin/login" ||
    pathname === "/"
  );
};

const redirectToLogin = () => {
  if (!isAuthPage()) {
    window.location.href = "/login";
  }
};

const setAuthorizationHeader = (
  config: Pick<RetryableRequestConfig, "headers">,
  accessToken: string,
) => {
  const nextHeaders = config.headers ?? {};
  (nextHeaders as Record<string, string>).Authorization =
    `Bearer ${accessToken}`;
  config.headers = nextHeaders;
};

const requestNewAccessToken = async (): Promise<string | null> => {
  const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);

  if (!refreshToken) {
    return null;
  }

  const { data } = await refreshClient.post<RefreshTokenResponse>(
    "v1/auth/refresh",
    { refreshToken },
  );

  if (!data?.accessToken || !data?.refreshToken) {
    return null;
  }

  localStorage.setItem(ACCESS_TOKEN_KEY, data.accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, data.refreshToken);

  return data.accessToken;
};

const getRefreshedAccessToken = async () => {
  if (!refreshRequest) {
    refreshRequest = requestNewAccessToken().finally(() => {
      refreshRequest = null;
    });
  }

  return refreshRequest;
};

base.interceptors.request.use(
  (config) => {
    const accessToken = localStorage.getItem(ACCESS_TOKEN_KEY);

    if (accessToken) {
      setAuthorizationHeader(config, accessToken);
    }

    return config;
  },
  (error) => Promise.reject(error),
);

base.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const requestUrl = originalRequest?.url ?? "";
    const isRefreshRequest =
      typeof requestUrl === "string" && requestUrl.includes("v1/auth/refresh");

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isRefreshRequest
    ) {
      originalRequest._retry = true;

      try {
        const nextAccessToken = await getRefreshedAccessToken();

        if (nextAccessToken) {
          setAuthorizationHeader(originalRequest, nextAccessToken);
          return base(originalRequest);
        }
      } catch {
        clearStoredTokens();
        redirectToLogin();
        return Promise.reject(error);
      }

      clearStoredTokens();
      redirectToLogin();
    } else if (error.response?.status === 401) {
      clearStoredTokens();
      redirectToLogin();
    }

    return Promise.reject(error);
  },
);

export default base;
