package com.ssafy.backend.domain.group.repository;

import com.ssafy.backend.domain.group.entity.Group;
import com.ssafy.backend.domain.group.entity.InvestVote;
import com.ssafy.backend.domain.group.entity.enums.VoteStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InvestVoteRepository extends JpaRepository<InvestVote, Long> {

    /** 특정 모임의 전체 투자 제안 목록 (최신순) */
    List<InvestVote> findByGroupOrderByCreatedAtDesc(Group group);

    /** 특정 모임의 진행 중인 투자 제안 목록 */
    List<InvestVote> findByGroupAndStatus(Group group, VoteStatus status);
}
