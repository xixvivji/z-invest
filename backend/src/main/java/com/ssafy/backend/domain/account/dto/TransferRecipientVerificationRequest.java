package com.ssafy.backend.domain.account.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class TransferRecipientVerificationRequest {

    @NotBlank
    private String accountNo;
}
