package com.ssafy.backend.domain.shortform.repository;

import com.ssafy.backend.domain.shortform.entity.ShortformView;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;

public interface ShortformViewRepository extends JpaRepository<ShortformView, Long> {

    /**
     * 1시간 이내 동일 유저의 동일 숏폼 조회 기록 존재 여부 확인
     */
    boolean existsByShortformIdAndUserIdAndViewedAtAfter(
            String shortformId, Long userId, LocalDateTime threshold
    );

    void deleteAllByShortformId(String shortformId);
}
