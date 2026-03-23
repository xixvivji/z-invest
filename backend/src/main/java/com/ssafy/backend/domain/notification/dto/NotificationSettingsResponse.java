package com.ssafy.backend.domain.notification.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class NotificationSettingsResponse {
    private boolean allEnabled;
    private boolean priceEnabled;
    private boolean groupEnabled;
}
