package com.ssafy.backend.domain.notification.service;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.auth.service.AppUserResolver;
import com.ssafy.backend.domain.notification.dto.NotificationSettingsResponse;
import com.ssafy.backend.domain.notification.dto.NotificationSettingsUpdateRequest;
import com.ssafy.backend.domain.notification.entity.NotificationPreference;
import com.ssafy.backend.domain.notification.repository.NotificationPreferenceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class NotificationSettingsService {

    private final AppUserResolver appUserResolver;
    private final NotificationPreferenceRepository notificationPreferenceRepository;

    @Transactional
    public NotificationSettingsResponse getMySettings(String userId) {
        AppUser appUser = appUserResolver.resolve(userId);
        NotificationPreference preference = getOrCreatePreference(appUser);
        return toResponse(preference);
    }

    @Transactional
    public NotificationSettingsResponse updateMySettings(String userId, NotificationSettingsUpdateRequest request) {
        AppUser appUser = appUserResolver.resolve(userId);
        NotificationPreference preference = getOrCreatePreference(appUser);
        preference.setAllEnabled(Boolean.TRUE.equals(request.getAllEnabled()));
        preference.setPriceEnabled(Boolean.TRUE.equals(request.getPriceEnabled()));
        preference.setGroupEnabled(Boolean.TRUE.equals(request.getGroupEnabled()));
        notificationPreferenceRepository.save(preference);
        return toResponse(preference);
    }

    @Transactional(readOnly = true)
    public boolean isGroupNotificationEnabled(AppUser appUser) {
        NotificationPreference preference = notificationPreferenceRepository.findByAppUser(appUser)
                .orElse(null);
        return preference == null || (preference.isAllEnabled() && preference.isGroupEnabled());
    }

    private NotificationPreference getOrCreatePreference(AppUser appUser) {
        return notificationPreferenceRepository.findByAppUser(appUser)
                .orElseGet(() -> notificationPreferenceRepository.save(NotificationPreference.builder()
                        .appUser(appUser)
                        .allEnabled(true)
                        .priceEnabled(true)
                        .groupEnabled(true)
                        .build()));
    }

    private NotificationSettingsResponse toResponse(NotificationPreference preference) {
        return NotificationSettingsResponse.builder()
                .allEnabled(preference.isAllEnabled())
                .priceEnabled(preference.isPriceEnabled())
                .groupEnabled(preference.isGroupEnabled())
                .build();
    }
}
