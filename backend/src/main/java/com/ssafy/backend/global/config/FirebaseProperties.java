package com.ssafy.backend.global.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "firebase")
@Getter
@Setter
public class FirebaseProperties {
    private boolean enabled = false;
    private String projectId;
    private String credentialsPath;
    private String credentialsJsonBase64;
}
