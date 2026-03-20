import { provisionFinanceUserKey } from "@/shared/api/finance";
import { getMyProfile } from "@/shared/api/profile";

export const DEFAULT_POST_LOGIN_PATH = "/feed";
export const ACCOUNT_OPEN_STEP1_PATH = "/account-open/step1";

export const getPostLoginRedirectPath = async () => {
  const response = await getMyProfile();

  if (!response.data.userKey) {
    try {
      await provisionFinanceUserKey();
    } catch {
      // 금융망 오류는 로그인 흐름에 영향 주지 않음
      console.warn("금융망 userKey 발급 실패 - 나중에 재시도");
    }
  }

  return response.data.accountCount === 0
    ? ACCOUNT_OPEN_STEP1_PATH
    : DEFAULT_POST_LOGIN_PATH;
};
