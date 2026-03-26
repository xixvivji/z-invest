package com.ssafy.backend.domain.member.repository;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.member.entity.Member;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MemberRepository extends JpaRepository<Member, Long> {

    Optional<Member> findByUserId(String userId);

    Optional<Member> findByUserKey(String userKey);

    boolean existsByUserId(String userId);

    Optional<Member> findByAppUser(AppUser appUser);

    List<Member> findTop20ByUserIdContainingIgnoreCaseOrderByIdDesc(String userId);
}
