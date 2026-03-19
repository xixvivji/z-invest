import base from "@/shared/api/base";
import type { ProfileResponse } from "@/entities/profile/model/profile";
import type { ApiResponse } from "@/shared/type/api";

const MY_PROFILE_ENDPOINT = "/users/profile/me";

export const getMyProfile = async (): Promise<ApiResponse<ProfileResponse>> => {
  const { data } = await base.get<ApiResponse<ProfileResponse>>(
    MY_PROFILE_ENDPOINT,
  );
  return data;
};
