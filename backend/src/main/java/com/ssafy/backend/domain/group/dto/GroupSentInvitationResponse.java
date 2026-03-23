package com.ssafy.backend.domain.group.dto;

import java.time.LocalDateTime;
import lombok.Builder;

@Builder
public record GroupSentInvitationResponse(
        Long id,
        String inviteeUserId,
        String inviteeName,
        String inviteeHandle,
        String inviteeAvatarUrl,
        String status,
        LocalDateTime createdAt
) {
}
