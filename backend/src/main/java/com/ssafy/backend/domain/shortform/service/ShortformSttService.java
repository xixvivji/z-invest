package com.ssafy.backend.domain.shortform.service;

import com.ssafy.backend.domain.shortform.client.AiSttClient;
import com.ssafy.backend.domain.shortform.entity.ShortformSttResult;
import com.ssafy.backend.domain.shortform.entity.enums.SttStatus;
import com.ssafy.backend.domain.shortform.event.ShortformUploadedEvent;
import com.ssafy.backend.domain.shortform.repository.ShortformSttResultRepository;
import com.ssafy.backend.domain.shortform.support.ShortformUploadPolicy;
import com.ssafy.backend.global.s3.S3Uploader;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Slf4j
@Service
@RequiredArgsConstructor
public class ShortformSttService {

    private final ShortformSttResultRepository sttResultRepository;
    private final AiSttClient aiSttClient;
    private final S3Uploader s3Uploader;

    @Async("sttTaskExecutor")
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void handleShortformUploaded(ShortformUploadedEvent event) {
        String shortformId = event.shortformId();

        if (sttResultRepository.existsByShortformIdAndStatus(shortformId, SttStatus.COMPLETED)) {
            log.debug("STT already completed for shortform {}, skipping", shortformId);
            return;
        }

        ShortformSttResult result = ShortformSttResult.builder()
                .shortformId(shortformId)
                .status(SttStatus.PENDING)
                .build();
        sttResultRepository.save(result);

        try {
            String videoUrl = s3Uploader.generatePresignedGetUrl(
                    event.videoKey(), ShortformUploadPolicy.PRESIGNED_GET_EXPIRE_SECONDS);

            AiSttClient.SttResponse sttResponse = aiSttClient.transcribeFromUrl(videoUrl);

            result.setStatus(SttStatus.COMPLETED);
            result.setTranscript(sttResponse.transcript());
            result.setSummary1(sttResponse.ai_insight_summary_1());
            result.setSummary2(sttResponse.ai_insight_summary_2());
            result.setSummary3(sttResponse.ai_insight_summary_3());
            sttResultRepository.save(result);

            log.info("STT completed for shortform {}", shortformId);
        } catch (Exception e) {
            log.error("STT failed for shortform {}", shortformId, e);
            result.setStatus(SttStatus.FAILED);
            sttResultRepository.save(result);
        }
    }
}
