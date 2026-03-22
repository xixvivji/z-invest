package com.ssafy.backend.domain.group.repository;

import com.ssafy.backend.domain.group.entity.DissolutionVote;
import com.ssafy.backend.domain.group.entity.Group;
import com.ssafy.backend.domain.group.entity.enums.VoteStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface DissolutionVoteRepository extends JpaRepository<DissolutionVote, Long> {

    Optional<DissolutionVote> findByGroupAndStatus(Group group, VoteStatus status);

    boolean existsByGroupAndStatus(Group group, VoteStatus status);

    Optional<DissolutionVote> findTopByGroupOrderByCreatedAtDesc(Group group);
}
