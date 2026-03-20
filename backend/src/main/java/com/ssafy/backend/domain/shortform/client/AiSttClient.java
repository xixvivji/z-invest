package com.ssafy.backend.domain.shortform.client;

import com.ssafy.backend.global.config.AiReportProperties;
import com.ssafy.backend.global.exception.ServiceUnavailableException;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

@Component
public class AiSttClient {

    private final RestTemplate sttRestTemplate;
    private final AiReportProperties aiReportProperties;

    public AiSttClient(
            @Qualifier("sttRestTemplate") RestTemplate sttRestTemplate,
            AiReportProperties aiReportProperties
    ) {
        this.sttRestTemplate = sttRestTemplate;
        this.aiReportProperties = aiReportProperties;
    }

    public SttResponse transcribeFromUrl(String videoUrl) {
        String url = aiReportProperties.getBaseUrl() + "/ai/stt/url";
        try {
            SttResponse response = sttRestTemplate.postForObject(url, new SttUrlRequest(videoUrl), SttResponse.class);
            if (response == null) {
                throw new ServiceUnavailableException("AI STT service returned an empty response.");
            }
            return response;
        } catch (RestClientException ex) {
            throw new ServiceUnavailableException("AI STT service is unavailable: " + ex.getMessage());
        }
    }

    public record SttUrlRequest(String video_url) {
    }

    public record SttResponse(
            String transcript,
            String ai_insight_summary_1,
            String ai_insight_summary_2,
            String ai_insight_summary_3
    ) {
    }
}
