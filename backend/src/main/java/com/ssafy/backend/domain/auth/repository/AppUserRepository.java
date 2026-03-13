package com.ssafy.backend.domain.auth.repository;

import com.ssafy.backend.domain.auth.entity.AppUser;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AppUserRepository extends JpaRepository<AppUser, Long> {

    /** SSAFY OAuth userId 기준 서비스 회원 조회 (콜백 시 기존 회원 식별) */
    Optional<AppUser> findByProviderUserId(String providerUserId);

    /** 이메일 기준 서비스 회원 조회 (providerUserId 없을 때 fallback) */
    Optional<AppUser> findByEmail(String email);

    /** SSAFY OAuth userId로 회원이 이미 존재하는지 확인 (최초 로그인 분기) */
    boolean existsByProviderUserId(String providerUserId);
}
