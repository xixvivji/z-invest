package com.ssafy.backend.domain.notification.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PushTokenRegisterRequest {
    @NotBlank
    private String token;

    @NotBlank
    private String deviceType;
}
