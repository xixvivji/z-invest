package com.ssafy.backend.domain.notification.service;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.auth.service.AppUserResolver;
import com.ssafy.backend.domain.notification.dto.PushTokenRegisterRequest;
import com.ssafy.backend.domain.notification.entity.PushToken;
import com.ssafy.backend.domain.notification.repository.PushTokenRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
public class PushTokenService {

    private final AppUserResolver appUserResolver;
    private final PushTokenRepository pushTokenRepository;

    @Transactional
    public void registerToken(String userId, PushTokenRegisterRequest request) {
        AppUser appUser = appUserResolver.resolve(userId);
        PushToken pushToken = pushTokenRepository.findByToken(request.getToken())
                .orElseGet(() -> PushToken.builder().token(request.getToken()).build());

        pushToken.setAppUser(appUser);
        pushToken.setDeviceType(request.getDeviceType().trim());
        pushToken.setEnabled(true);
        pushTokenRepository.save(pushToken);
    }

    @Transactional
    public void deleteToken(String userId, String token) {
        if (!StringUtils.hasText(token)) {
            return;
        }
        AppUser appUser = appUserResolver.resolve(userId);
        pushTokenRepository.deleteByAppUserAndToken(appUser, token);
    }
}
