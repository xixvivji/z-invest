package com.ssafy.backend.domain.notification.service;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.google.firebase.messaging.FirebaseMessaging;
import com.google.firebase.messaging.Message;
import com.google.firebase.messaging.Notification;
import com.google.firebase.messaging.WebpushConfig;
import com.google.firebase.messaging.WebpushFcmOptions;
import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.member.repository.MemberRepository;
import com.ssafy.backend.domain.notification.entity.PushToken;
import com.ssafy.backend.domain.notification.repository.PushTokenRepository;
import com.ssafy.backend.global.config.FirebaseProperties;
import java.io.ByteArrayInputStream;
import java.io.FileInputStream;
import java.io.InputStream;
import java.util.Base64;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
@Slf4j
public class PushNotificationService {

    private static final String APP_NAME = "z-invest-firebase";

    private final FirebaseProperties firebaseProperties;
    private final PushTokenRepository pushTokenRepository;
    private final MemberRepository memberRepository;
    private final NotificationSettingsService notificationSettingsService;

    public void sendGroupNotificationToUserKeys(List<String> userKeys, String title, String body, String link) {
        for (String userKey : userKeys) {
            memberRepository.findByUserKey(userKey)
                    .map(member -> member.getAppUser())
                    .ifPresent(appUser -> sendToUser(appUser, title, body, link, true));
        }
    }

    public void sendGroupNotificationToUserKey(String userKey, String title, String body, String link) {
        memberRepository.findByUserKey(userKey)
                .map(member -> member.getAppUser())
                .ifPresent(appUser -> sendToUser(appUser, title, body, link, true));
    }

    private void sendToUser(AppUser appUser, String title, String body, String link, boolean groupNotification) {
        if (appUser == null) {
            return;
        }
        if (groupNotification && !notificationSettingsService.isGroupNotificationEnabled(appUser)) {
            return;
        }

        FirebaseMessaging messaging = getFirebaseMessagingOrNull();
        if (messaging == null) {
            return;
        }

        List<PushToken> tokens = pushTokenRepository.findAllByAppUserAndEnabledTrue(appUser);
        for (PushToken token : tokens) {
            try {
                Message message = Message.builder()
                        .setToken(token.getToken())
                        .setNotification(Notification.builder().setTitle(title).setBody(body).build())
                        .putData("title", title)
                        .putData("body", body)
                        .putData("link", link)
                        .setWebpushConfig(WebpushConfig.builder()
                                .setFcmOptions(WebpushFcmOptions.withLink(link))
                                .build())
                        .build();
                messaging.send(message);
            } catch (Exception exception) {
                log.warn("Failed to send FCM notification to token={}: {}", token.getId(), exception.getMessage());
            }
        }
    }

    private FirebaseMessaging getFirebaseMessagingOrNull() {
        if (!firebaseProperties.isEnabled()) {
            return null;
        }
        try {
            FirebaseApp app = FirebaseApp.getApps().stream()
                    .filter(candidate -> APP_NAME.equals(candidate.getName()))
                    .findFirst()
                    .orElseGet(this::initializeFirebaseApp);
            return FirebaseMessaging.getInstance(app);
        } catch (Exception exception) {
            log.warn("Firebase messaging is not available: {}", exception.getMessage());
            return null;
        }
    }

    private FirebaseApp initializeFirebaseApp() {
        try (InputStream inputStream = openCredentialStream()) {
            GoogleCredentials credentials = GoogleCredentials.fromStream(inputStream);
            FirebaseOptions.Builder builder = FirebaseOptions.builder().setCredentials(credentials);
            if (StringUtils.hasText(firebaseProperties.getProjectId())) {
                builder.setProjectId(firebaseProperties.getProjectId());
            }
            return FirebaseApp.initializeApp(builder.build(), APP_NAME);
        } catch (Exception exception) {
            throw new IllegalStateException("Failed to initialize Firebase app.", exception);
        }
    }

    private InputStream openCredentialStream() throws Exception {
        if (StringUtils.hasText(firebaseProperties.getCredentialsJsonBase64())) {
            byte[] decoded = Base64.getDecoder().decode(firebaseProperties.getCredentialsJsonBase64());
            return new ByteArrayInputStream(decoded);
        }
        if (StringUtils.hasText(firebaseProperties.getCredentialsPath())) {
            return new FileInputStream(firebaseProperties.getCredentialsPath());
        }
        throw new IllegalStateException("Firebase credentials are not configured.");
    }
}
