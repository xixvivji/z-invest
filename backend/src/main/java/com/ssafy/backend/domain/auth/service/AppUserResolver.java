package com.ssafy.backend.domain.auth.service;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.auth.repository.AppUserRepository;
import com.ssafy.backend.global.exception.BusinessException;
import com.ssafy.backend.global.exception.ErrorCode;
import com.ssafy.backend.global.exception.NotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

@Component
@RequiredArgsConstructor
public class AppUserResolver {

    private final AppUserRepository appUserRepository;

    public AppUser resolve(String userId) {
        if (!StringUtils.hasText(userId)) {
            throw BusinessException.of(ErrorCode.UNAUTHORIZED, "Authenticated user is required.");
        }

        try {
            return appUserRepository.findById(Long.valueOf(userId))
                    .orElseThrow(() -> new NotFoundException("User not found."));
        } catch (NumberFormatException exception) {
            throw BusinessException.of(ErrorCode.UNAUTHORIZED, "Authenticated user is invalid.");
        }
    }
}
