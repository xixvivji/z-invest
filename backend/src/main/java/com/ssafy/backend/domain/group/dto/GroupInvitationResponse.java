package com.ssafy.backend.domain.group.dto;

import java.time.LocalDateTime;
import lombok.Builder;

@Builder
public record GroupInvitationResponse(
        Long id,
        String inviteeUserId,
        String status,
        LocalDateTime createdAt,
        GroupInvitationGroup group
) {

    @Builder
    public record GroupInvitationGroup(
            Long id,
            String groupName,
            String stockAccountNumber
    ) {
    }
}
