package com.ssafy.backend.domain.group.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;

public record GroupCreateRequest(
        @NotBlank(message = "leaderUserKey는 필수입니다.")
        String leaderUserKey,

        @NotBlank(message = "groupName은 필수입니다.")
        @Size(max = 50, message = "groupName은 50자 이하여야 합니다.")
        String groupName,

        @Pattern(
                regexp = "travel|car|home|gift|other",
                message = "category는 travel, car, home, gift, other 중 하나여야 합니다."
        )
        String category,

        Long targetAmount,

        Long memberContribution,

        LocalDate endDate,

        String imageKey,

        List<String> inviteeUserIds
) {
}
