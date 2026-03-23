package com.ssafy.backend.domain.faq.service;

import org.springframework.http.ResponseEntity;

import java.util.Map;

public interface FaqService {

    // 조회
    ResponseEntity<?> getFaqList();
    ResponseEntity<?> getFaqDetail(Long id);

    // 관리자 기능
    ResponseEntity<?> createFaq(Map<String, Object> param);
    ResponseEntity<?> updateFaq(Long id, Map<String, Object> param);
    ResponseEntity<?> deleteFaq(Long id);
}