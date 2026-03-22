package com.ssafy.backend.domain.auth.repository;

import com.ssafy.backend.domain.auth.entity.AppUser;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AppUserRepository extends JpaRepository<AppUser, Long> {

    Optional<AppUser> findByProviderUserId(String providerUserId);

    Optional<AppUser> findByEmail(String email);

    boolean existsByProviderUserId(String providerUserId);

    List<AppUser> findTop20ByNameContainingIgnoreCaseOrEmailContainingIgnoreCaseOrderByIdDesc(
            String nameKeyword,
            String emailKeyword
    );
}
