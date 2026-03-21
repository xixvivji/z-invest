package com.ssafy.backend.domain.group.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;

public record GroupCreateRequest(
        @Schema(description = "모임 리더의 금융 userKey", example = "cf1d49ba-663b-495d-9227-fc2643aa7c5e")
        @NotBlank(message = "leaderUserKey는 필수입니다.")
        String leaderUserKey,

        @Schema(description = "모임 이름", example = "삼성전자 투자 모임")
        @NotBlank(message = "groupName은 필수입니다.")
        @Size(max = 50, message = "groupName은 50자 이하여야 합니다.")
        String groupName,

        @Schema(description = "모임 카테고리", example = "travel")
        @Pattern(
                regexp = "travel|car|home|gift|other",
                message = "category는 travel, car, home, gift, other 중 하나여야 합니다."
        )
        String category,

        @Schema(description = "목표 금액", example = "1000000")
        Long targetAmount,

        @Schema(description = "1인당 분담 금액", example = "100000")
        Long memberContribution,

        @Schema(description = "모임 종료일", example = "2026-04-30")
        LocalDate endDate,

        @Schema(description = "업로드 완료된 그룹 이미지 S3 key", example = "group-images/2/example.jpg")
        String imageKey,

        @Schema(description = "초대할 사용자 userId 목록", example = "[\"member1@ssafy.io\", \"member2@ssafy.io\"]")
        List<String> inviteeUserIds
) {
}
