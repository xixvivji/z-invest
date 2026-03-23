package com.ssafy.backend.domain.admin.controller;

import com.ssafy.backend.domain.admin.service.AdminService;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * 📌 AdminController
 * 👉 클라이언트(프론트) 요청을 받는 입구
 */
@RestController // 👉 REST API 컨트롤러 (JSON 반환)
@RequestMapping("/api/admins") // 👉 공통 URL prefix
@RequiredArgsConstructor // 👉 생성자 자동 생성 (Service 주입)
public class AdminController {

    private final AdminService adminService;

    /**
     * 📌 회원가입 API
     * 👉 POST /api/admins/signup
     */
    @PostMapping("/signup")
    public ResponseEntity<?> signup(@RequestBody Map<String, Object> param) {

        // 👉 요청 데이터 그대로 Service로 넘김
        return adminService.signup(param);
    }
}