package com.ssafy.backend.domain.group.repository;

import com.ssafy.backend.domain.group.entity.DissolutionVote;
import com.ssafy.backend.domain.group.entity.DissolutionVoteRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DissolutionVoteRecordRepository extends JpaRepository<DissolutionVoteRecord, Long> {

    List<DissolutionVoteRecord> findByVote(DissolutionVote vote);

    boolean existsByVoteAndUserKey(DissolutionVote vote, String userKey);

    long countByVoteAndAgreed(DissolutionVote vote, Boolean agreed);
}
