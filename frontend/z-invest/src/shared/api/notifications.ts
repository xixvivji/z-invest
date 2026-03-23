import base from "@/shared/api/base";
import type { ApiResponse } from "@/shared/type/api";

export interface NotificationSettingsResponse {
  allEnabled: boolean;
  priceEnabled: boolean;
  groupEnabled: boolean;
}

export interface NotificationSettingsUpdateRequest {
  allEnabled: boolean;
  priceEnabled: boolean;
  groupEnabled: boolean;
}

export interface PushTokenRegisterRequest {
  token: string;
  deviceType: string;
}

export const getMyNotificationSettings = async (): Promise<ApiResponse<NotificationSettingsResponse>> => {
  const { data } = await base.get<ApiResponse<NotificationSettingsResponse>>("/v1/notifications/me/settings");
  return data;
};

export const updateMyNotificationSettings = async (
  request: NotificationSettingsUpdateRequest,
): Promise<ApiResponse<NotificationSettingsResponse>> => {
  const { data } = await base.put<ApiResponse<NotificationSettingsResponse>>("/v1/notifications/me/settings", request);
  return data;
};

export const registerPushToken = async (
  request: PushTokenRegisterRequest,
): Promise<ApiResponse<void>> => {
  const { data } = await base.post<ApiResponse<void>>("/v1/notifications/me/token", request);
  return data;
};

export const deletePushToken = async (token: string): Promise<ApiResponse<void>> => {
  const { data } = await base.delete<ApiResponse<void>>("/v1/notifications/me/token", {
    params: { token },
  });
  return data;
};
