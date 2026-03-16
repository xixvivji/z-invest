package com.ssafy.backend.domain.invest.stockaccount.repository;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.invest.stockaccount.entity.GroupOrderProposal;
import com.ssafy.backend.domain.invest.stockaccount.entity.GroupOrderVote;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GroupOrderVoteRepository extends JpaRepository<GroupOrderVote, Long> {

    Optional<GroupOrderVote> findByProposalAndVoterAppUser(GroupOrderProposal proposal, AppUser voterAppUser);

    List<GroupOrderVote> findAllByProposalOrderByCreatedAtAsc(GroupOrderProposal proposal);
}
