package com.ssafy.backend.domain.group.entity.enums;

public enum VoteStatus {
    IN_PROGRESS, // 진행 중
    APPROVED,    // 만장일치 가결 → 해지 처리
    REJECTED     // 반대표 또는 기간 만료 → 무효
}
