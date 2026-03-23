package com.ssafy.backend.domain.notification.repository;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.notification.entity.PushToken;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PushTokenRepository extends JpaRepository<PushToken, Long> {
    Optional<PushToken> findByToken(String token);

    List<PushToken> findAllByAppUserAndEnabledTrue(AppUser appUser);

    void deleteByAppUserAndToken(AppUser appUser, String token);
}
