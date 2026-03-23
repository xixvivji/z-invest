package com.ssafy.backend.domain.invest.investmenttest.repository;

import com.ssafy.backend.domain.invest.investmenttest.entity.InvestmentQuestion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InvestmentQuestionRepository extends JpaRepository<InvestmentQuestion, Long> {
    List<InvestmentQuestion> findAllByOrderBySequenceAsc();
}
