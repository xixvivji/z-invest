package com.ssafy.backend.domain.faq.controller;

import com.ssafy.backend.domain.faq.service.FaqService;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/faqs")
@RequiredArgsConstructor
public class AdminFaqController {

    private final FaqService faqService;

    // 📌 FAQ 등록
    @PostMapping
    public ResponseEntity<?> createFaq(@RequestBody Map<String, Object> param) {
        return faqService.createFaq(param);
    }

    // 📌 FAQ 수정
    @PutMapping("/{id}")
    public ResponseEntity<?> updateFaq(
            @PathVariable Long id,
            @RequestBody Map<String, Object> param
    ) {
        return faqService.updateFaq(id, param);
    }

    // 📌 FAQ 삭제
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteFaq(@PathVariable Long id) {
        return faqService.deleteFaq(id);
    }
}