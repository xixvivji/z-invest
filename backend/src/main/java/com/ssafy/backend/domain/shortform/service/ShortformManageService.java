package com.ssafy.backend.domain.shortform.service;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.auth.service.AppUserResolver;
import com.ssafy.backend.domain.shortform.entity.Shortform;
import com.ssafy.backend.domain.shortform.repository.ShortformLikeRepository;
import com.ssafy.backend.domain.shortform.repository.ShortformRepository;
import com.ssafy.backend.domain.shortform.repository.ShortformSttResultRepository;
import com.ssafy.backend.domain.shortform.repository.ShortformStockRepository;
import com.ssafy.backend.domain.shortform.repository.ShortformViewRepository;
import com.ssafy.backend.global.exception.BusinessException;
import com.ssafy.backend.global.exception.ErrorCode;
import com.ssafy.backend.global.s3.S3Uploader;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ShortformManageService {

    private final ShortformRepository shortformRepository;
    private final ShortformStockRepository shortformStockRepository;
    private final ShortformSttResultRepository shortformSttResultRepository;
    private final ShortformLikeRepository shortformLikeRepository;
    private final ShortformViewRepository shortformViewRepository;
    private final AppUserResolver appUserResolver;
    private final S3Uploader s3Uploader;

    @Transactional
    public void deleteShortform(String shortformId, String userId) {
        AppUser appUser = appUserResolver.resolve(userId);

        Shortform shortform = shortformRepository.findById(shortformId)
                .orElseThrow(() -> BusinessException.of(ErrorCode.SHORTFORM_NOT_FOUND));

        if (!shortform.getUploaderId().equals(appUser.getId())) {
            throw BusinessException.of(
                    ErrorCode.ACCESS_DENIED,
                    "You can only delete your own shortform."
            );
        }

        String videoKey = shortform.getVideoKey();
        String thumbnailKey = shortform.getThumbnailKey();

        shortformLikeRepository.deleteAllByShortformId(shortformId);
        shortformViewRepository.deleteAllByShortformId(shortformId);
        shortformStockRepository.deleteByShortformId(shortformId);
        shortformSttResultRepository.deleteByShortformId(shortformId);
        shortformRepository.delete(shortform);

        s3Uploader.deleteObjectQuietly(videoKey);
        s3Uploader.deleteObjectQuietly(thumbnailKey);
    }
}
