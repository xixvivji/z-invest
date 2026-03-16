package com.ssafy.backend.domain.group.repository;

import com.ssafy.backend.domain.group.entity.InvestVote;
import com.ssafy.backend.domain.group.entity.InvestVoteRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InvestVoteRecordRepository extends JpaRepository<InvestVoteRecord, Long> {

    /** 특정 투자 제안의 전체 투표 기록 */
    List<InvestVoteRecord> findByInvestVote(InvestVote investVote);

    /** 중복 투표 확인 */
    boolean existsByInvestVoteAndUserKey(InvestVote investVote, String userKey);

    /** 찬성/반대 수 조회 */
    long countByInvestVoteAndAgreed(InvestVote investVote, Boolean agreed);
}
