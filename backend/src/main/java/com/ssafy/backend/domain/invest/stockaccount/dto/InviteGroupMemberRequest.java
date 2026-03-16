package com.ssafy.backend.domain.invest.stockaccount.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "그룹 주식계좌 멤버 초대 요청")
public class InviteGroupMemberRequest {

    @Email(message = "Valid member email is required.")
    @NotBlank(message = "Member email is required.")
    @Schema(description = "초대할 사용자 이메일", example = "member@ssafy.io")
    private String email;
}
