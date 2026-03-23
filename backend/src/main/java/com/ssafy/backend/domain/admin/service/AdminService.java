package com.ssafy.backend.domain.admin.service;

import org.springframework.http.ResponseEntity;

import java.util.Map;

/**
 * 📌 UserService 인터페이스
 * 👉 어떤 기능이 있는지만 정의 (설계도 역할)
 */
public interface AdminService {

    /**
     * 📌 회원가입
     * @param param (Map 형태로 요청 데이터 받음)
     */
    ResponseEntity<?> signup(Map<String, Object> param);
}
