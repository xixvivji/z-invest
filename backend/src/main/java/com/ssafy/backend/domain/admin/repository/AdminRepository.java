package com.ssafy.backend.domain.admin.repository;
import com.ssafy.backend.domain.admin.entity.Admin; // 📌 우리가 만든 User Entity
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * 📌 AdminRepository
 * 👉 DB 접근을 담당하는 인터페이스
 */
@Repository
public interface AdminRepository extends JpaRepository<Admin, Long> {
    
    /**
     * 📌 이메일로 회원 존재 여부 확인
     * 👉 Spring Data JPA가 자동으로 쿼리 만들어줌
     * 👉 SELECT COUNT(*) FROM admin WHERE email = ?
     */
    boolean existsByEmail(String email);

}
