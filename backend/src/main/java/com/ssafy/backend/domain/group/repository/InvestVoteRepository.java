package com.ssafy.backend.domain.group.repository;

import com.ssafy.backend.domain.group.entity.Group;
import com.ssafy.backend.domain.group.entity.InvestVote;
import com.ssafy.backend.domain.group.entity.enums.VoteStatus;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InvestVoteRepository extends JpaRepository<InvestVote, Long> {

    List<InvestVote> findByGroupOrderByCreatedAtDesc(Group group);

    List<InvestVote> findTop5ByGroupOrderByCreatedAtDesc(Group group);

    List<InvestVote> findByGroupAndStatus(Group group, VoteStatus status);

    boolean existsByGroup(Group group);
}
