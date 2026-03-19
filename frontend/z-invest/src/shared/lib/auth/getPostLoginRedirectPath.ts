import { getMyProfile } from "@/shared/api/profile";

export const DEFAULT_POST_LOGIN_PATH = "/feed";
export const ACCOUNT_OPEN_STEP1_PATH = "/account-open/step1";

export const getPostLoginRedirectPath = async () => {
  const response = await getMyProfile();

  return response.data.accountCount === 0
    ? ACCOUNT_OPEN_STEP1_PATH
    : DEFAULT_POST_LOGIN_PATH;
};
