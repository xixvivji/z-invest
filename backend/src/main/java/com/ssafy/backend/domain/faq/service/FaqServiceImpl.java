package com.ssafy.backend.domain.faq.service;

import com.ssafy.backend.domain.faq.entity.Faq;
import com.ssafy.backend.domain.faq.repository.FaqRepository;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class FaqServiceImpl implements FaqService {

    private final FaqRepository faqRepository;

    // 📌 FAQ 목록 조회
    @Override
    public ResponseEntity<?> getFaqList() {
        List<Faq> faqList = faqRepository.findByIsDeletedFalse();
        return ResponseEntity.ok(faqList);
    }

    // 📌 FAQ 상세 조회
    @Override
    public ResponseEntity<?> getFaqDetail(Long id) {

        Faq faq = faqRepository.findById(id).orElse(null);

        if (faq == null || faq.isDeleted()) {
            return ResponseEntity.badRequest().body("존재하지 않는 FAQ");
        }

        return ResponseEntity.ok(faq);
    }

    // 📌 FAQ 등록 (관리자)
    @Override
    public ResponseEntity<?> createFaq(Map<String, Object> param) {

        String question = (String) param.get("question");
        String answer = (String) param.get("answer");

        if (question == null || answer == null) {
            return ResponseEntity.badRequest().body("필수값 누락");
        }

        Faq faq = new Faq();
        faq.setQuestion(question);
        faq.setAnswer(answer);

        faqRepository.save(faq);

        return ResponseEntity.ok("FAQ 등록 성공");
    }

    // 📌 FAQ 수정 (관리자)
    @Override
    public ResponseEntity<?> updateFaq(Long id, Map<String, Object> param) {

        Faq faq = faqRepository.findById(id).orElse(null);

        if (faq == null || faq.isDeleted()) {
            return ResponseEntity.badRequest().body("존재하지 않는 FAQ");
        }

        String question = (String) param.get("question");
        String answer = (String) param.get("answer");

        if (question != null) {
            faq.setQuestion(question);
        }

        if (answer != null) {
            faq.setAnswer(answer);
        }

        faqRepository.save(faq);

        return ResponseEntity.ok("FAQ 수정 성공");
    }

    // 📌 FAQ 삭제 (Soft Delete)
    @Override
    public ResponseEntity<?> deleteFaq(Long id) {

        Faq faq = faqRepository.findById(id).orElse(null);

        if (faq == null || faq.isDeleted()) {
            return ResponseEntity.badRequest().body("존재하지 않는 FAQ");
        }

        faq.setDeleted(true);

        faqRepository.save(faq);

        return ResponseEntity.ok("FAQ 삭제 성공");
    }
}