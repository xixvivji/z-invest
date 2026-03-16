package com.ssafy.backend.domain.member.repository;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.member.entity.Member;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface MemberRepository extends JpaRepository<Member, Long> {

    /** 금융망 userId(이메일)로 회원 단건 조회 */
    Optional<Member> findByUserId(String userId);

    /** 금융망 userKey로 회원 단건 조회 */
    Optional<Member> findByUserKey(String userKey);

    /** 금융망 userId 존재 여부 확인 */
    boolean existsByUserId(String userId);

    /** 서비스 회원(AppUser)과 연결된 금융망 회원 조회 */
    Optional<Member> findByAppUser(AppUser appUser);
}
