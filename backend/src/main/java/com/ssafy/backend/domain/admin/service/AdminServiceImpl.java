package com.ssafy.backend.domain.admin.service;

import com.ssafy.backend.domain.admin.dto.AdminLoginRequest;
import com.ssafy.backend.domain.admin.entity.Admin;
import com.ssafy.backend.domain.admin.repository.AdminRepository;
import com.ssafy.backend.global.security.JwtTokenProvider;
import java.util.LinkedHashMap;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
public class AdminServiceImpl implements AdminService {

    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;

    @Override
    public ResponseEntity<?> signup(Map<String, Object> param) {
        String email = (String) param.get("email");
        String password = (String) param.get("password");
        String name = (String) param.get("name");

        if (!StringUtils.hasText(email) || !StringUtils.hasText(password) || !StringUtils.hasText(name)) {
            return ResponseEntity.badRequest().body(Map.of("message", "필수값이 누락되었습니다."));
        }

        if (adminRepository.existsByEmail(email)) {
            return ResponseEntity.badRequest().body(Map.of("message", "이미 존재하는 관리자 이메일입니다."));
        }

        Admin admin = new Admin();
        admin.setEmail(email.trim());
        admin.setPassword(passwordEncoder.encode(password));
        admin.setName(name.trim());
        adminRepository.save(admin);

        return ResponseEntity.ok(Map.of("message", "관리자 회원가입이 완료되었습니다."));
    }

    @Override
    public ResponseEntity<?> login(AdminLoginRequest request) {
        if (request == null || !StringUtils.hasText(request.getId()) || !StringUtils.hasText(request.getPassword())) {
            return ResponseEntity.badRequest().body(Map.of("message", "아이디와 비밀번호를 입력해주세요."));
        }

        Admin admin = adminRepository.findByEmail(request.getId().trim()).orElse(null);
        if (admin == null) {
            return ResponseEntity.status(401).body(Map.of("message", "관리자 계정을 찾을 수 없습니다."));
        }

        boolean passwordMatched = passwordEncoder.matches(request.getPassword(), admin.getPassword())
                || request.getPassword().equals(admin.getPassword());
        if (!passwordMatched) {
            return ResponseEntity.status(401).body(Map.of("message", "비밀번호가 올바르지 않습니다."));
        }

        String token = jwtTokenProvider.createAccessToken(admin.getId().toString());
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("token", token);
        body.put("adminId", admin.getId());
        body.put("email", admin.getEmail());
        body.put("name", admin.getName());
        body.put("message", "로그인에 성공했습니다.");
        return ResponseEntity.ok(body);
    }
}
