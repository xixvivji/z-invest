package com.ssafy.backend.domain.shortform.service;

import com.ssafy.backend.domain.shortform.dto.ShortformLikeResponse;
import com.ssafy.backend.domain.shortform.entity.Shortform;
import com.ssafy.backend.domain.shortform.entity.ShortformLike;
import com.ssafy.backend.domain.shortform.entity.ShortformStock;
import com.ssafy.backend.domain.shortform.entity.UserTagWeight;
import com.ssafy.backend.domain.shortform.entity.UserTagWeightId;
import com.ssafy.backend.domain.shortform.repository.ShortformLikeRepository;
import com.ssafy.backend.domain.shortform.repository.ShortformRepository;
import com.ssafy.backend.domain.shortform.repository.ShortformStockRepository;
import com.ssafy.backend.domain.shortform.repository.UserTagWeightRepository;
import com.ssafy.backend.global.exception.BusinessException;
import com.ssafy.backend.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ShortformLikeService {

    private final ShortformRepository shortformRepository;
    private final ShortformLikeRepository shortformLikeRepository;
    private final ShortformStockRepository shortformStockRepository;
    private final UserTagWeightRepository userTagWeightRepository;

    /**
     * 좋아요 토글
     * - 좋아요 없음 → 추가: ShortformLike 삽입, likeCount+1, 태그 weight+1
     * - 좋아요 있음 → 취소: ShortformLike 삭제, likeCount-1, 태그 weight-1 (0 이하 시 행 삭제)
     */
    @Transactional
    public ShortformLikeResponse toggle(String shortformId, String userId) {
        Long userIdLong = Long.valueOf(userId);

        Shortform shortform = shortformRepository.findById(shortformId)
                .orElseThrow(() -> BusinessException.of(ErrorCode.SHORTFORM_NOT_FOUND));

        List<ShortformStock> stocks = shortformStockRepository.findByShortformId(shortformId);

        Optional<ShortformLike> existing = shortformLikeRepository.findByShortformIdAndUserId(shortformId, userIdLong);

        if (existing.isEmpty()) {
            return addLike(shortform, stocks, userIdLong);
        } else {
            return cancelLike(shortform, stocks, userIdLong, existing.get());
        }
    }

    // ── 좋아요 추가 ────────────────────────────────────────────────────────────

    private ShortformLikeResponse addLike(Shortform shortform, List<ShortformStock> stocks, Long userId) {
        shortformLikeRepository.save(ShortformLike.builder()
                .shortformId(shortform.getId())
                .userId(userId)
                .build());

        shortform.setLikeCount(shortform.getLikeCount() + 1);

        adjustTagWeights(userId, stocks, +1);

        return ShortformLikeResponse.builder()
                .shortformId(shortform.getId())
                .isLiked(true)
                .likeCount(shortform.getLikeCount())
                .build();
    }

    // ── 좋아요 취소 ────────────────────────────────────────────────────────────

    private ShortformLikeResponse cancelLike(Shortform shortform, List<ShortformStock> stocks, Long userId, ShortformLike like) {
        shortformLikeRepository.delete(like);

        shortform.setLikeCount(Math.max(0L, shortform.getLikeCount() - 1));

        adjustTagWeights(userId, stocks, -1);

        return ShortformLikeResponse.builder()
                .shortformId(shortform.getId())
                .isLiked(false)
                .likeCount(shortform.getLikeCount())
                .build();
    }

    // ── 태그 가중치 업서트 ─────────────────────────────────────────────────────

    /**
     * 좋아요한 숏폼의 종목 태그 가중치를 delta 만큼 조정
     * - delta = +1: upsert (없으면 생성, 있으면 +1)
     * - delta = -1: 감소 후 weight <= 0 이면 행 삭제
     */
    private void adjustTagWeights(Long userId, List<ShortformStock> stocks, int delta) {
        for (ShortformStock stock : stocks) {
            UserTagWeightId weightId = new UserTagWeightId(userId, stock.getStockTicker());
            Optional<UserTagWeight> existing = userTagWeightRepository.findById(weightId);

            if (existing.isPresent()) {
                UserTagWeight utw = existing.get();
                int newWeight = utw.getWeight() + delta;
                if (newWeight <= 0) {
                    userTagWeightRepository.delete(utw);
                } else {
                    utw.setWeight(newWeight);
                    utw.setUpdatedAt(LocalDateTime.now());
                }
            } else if (delta > 0) {
                userTagWeightRepository.save(UserTagWeight.builder()
                        .id(weightId)
                        .stockName(stock.getStockName())
                        .weight(delta)
                        .updatedAt(LocalDateTime.now())
                        .build());
            }
        }
    }
}
