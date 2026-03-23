package com.ssafy.backend.domain.admin.service;

import com.ssafy.backend.domain.admin.entity.Admin;
import com.ssafy.backend.domain.admin.repository.AdminRepository;


import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.util.Map;

/**
 * 📌 AdminService 구현체
 * 👉 실제 비즈니스 로직 처리하는 곳
 */
@Service // 👉 Spring이 관리하는 서비스 클래스
@RequiredArgsConstructor // 👉 생성자 자동 생성 (Repository 주입)
public class AdminServiceImpl implements AdminService {

    private final AdminRepository adminRepository;

    /**
     * 📌 회원가입 로직
     */
    @Override
    public ResponseEntity<?> signup(Map<String, Object> param) {

        // 1️⃣ Map에서 데이터 꺼내기
        String email = (String) param.get("email");
        String password = (String) param.get("password");
        String name = (String) param.get("name");

        // 2️⃣ 기본값 검증
        if (email == null || password == null || name == null) {
            return ResponseEntity.badRequest().body("필수값 누락");
        }

        // 3️⃣ 이메일 중복 체크
        if (adminRepository.existsByEmail(email)) {
            return ResponseEntity.badRequest().body("이미 존재하는 이메일");
        }

        // 4️⃣ Entity로 변환
        Admin admin = new Admin();
        admin.setEmail(email);
        admin.setPassword(password); // ⚠️ 나중에 암호화 필요
        admin.setName(name);

        // 5️⃣ DB 저장
        adminRepository.save(admin);

        // 6️⃣ 결과 반환
        return ResponseEntity.ok("회원가입 성공");
    }
}
