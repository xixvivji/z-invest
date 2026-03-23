package com.ssafy.backend.domain.faq.repository;

import com.ssafy.backend.domain.faq.entity.Faq;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FaqRepository extends JpaRepository<Faq, Long> {

    // 삭제되지 않은 FAQ만 조회
    List<Faq> findByIsDeletedFalse();
}
