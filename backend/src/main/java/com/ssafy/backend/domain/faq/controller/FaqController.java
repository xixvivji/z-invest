package com.ssafy.backend.domain.faq.controller;

import com.ssafy.backend.domain.faq.service.FaqService;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/faqs")
@RequiredArgsConstructor
public class FaqController {

    private final FaqService faqService;

    // 📌 목록 조회
    @GetMapping
    public ResponseEntity<?> getFaqList() {
        return faqService.getFaqList();
    }

    // 📌 상세 조회
    @GetMapping("/{id}")
    public ResponseEntity<?> getFaqDetail(@PathVariable Long id) {
        return faqService.getFaqDetail(id);
    }
}
