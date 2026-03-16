package com.ssafy.backend.domain.invest.stockaccount.dto;

import com.ssafy.backend.domain.invest.stockaccount.entity.StockAccountMember;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class StockAccountMemberResponse {
    private Long memberId;
    private Long appUserId;
    private String email;
    private String name;
    private String role;
    private String status;

    public static StockAccountMemberResponse from(StockAccountMember member) {
        return StockAccountMemberResponse.builder()
                .memberId(member.getId())
                .appUserId(member.getAppUser().getId())
                .email(member.getAppUser().getEmail())
                .name(member.getAppUser().getName())
                .role(member.getRole().name())
                .status(member.getStatus().name())
                .build();
    }
}
