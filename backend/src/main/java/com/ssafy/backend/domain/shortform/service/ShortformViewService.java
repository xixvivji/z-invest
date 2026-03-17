package com.ssafy.backend.domain.shortform.service;

import com.ssafy.backend.domain.shortform.dto.ShortformViewResponse;
import com.ssafy.backend.domain.shortform.entity.Shortform;
import com.ssafy.backend.domain.shortform.repository.ShortformRepository;
import com.ssafy.backend.global.exception.BusinessException;
import com.ssafy.backend.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ShortformViewService {

    private final ShortformRepository shortformRepository;

    /**
     * 조회수 +1 (중복 체크 없음, 호출 시 무조건 증가)
     */
    @Transactional
    public ShortformViewResponse view(String shortformId) {
        Shortform shortform = shortformRepository.findById(shortformId)
                .orElseThrow(() -> BusinessException.of(ErrorCode.SHORTFORM_NOT_FOUND));

        shortform.setViewCount(shortform.getViewCount() + 1);

        return ShortformViewResponse.builder()
                .shortformId(shortformId)
                .viewCount(shortform.getViewCount())
                .build();
    }
}
