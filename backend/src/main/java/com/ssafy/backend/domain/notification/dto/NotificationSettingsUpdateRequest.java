package com.ssafy.backend.domain.notification.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class NotificationSettingsUpdateRequest {
    @NotNull
    private Boolean allEnabled;

    @NotNull
    private Boolean priceEnabled;

    @NotNull
    private Boolean groupEnabled;
}
