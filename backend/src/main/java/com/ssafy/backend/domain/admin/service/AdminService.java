package com.ssafy.backend.domain.admin.service;

import com.ssafy.backend.domain.admin.dto.AdminLoginRequest;
import org.springframework.http.ResponseEntity;

import java.util.Map;

public interface AdminService {
    ResponseEntity<?> signup(Map<String, Object> param);

    ResponseEntity<?> login(AdminLoginRequest request);
}
