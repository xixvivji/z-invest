package com.ssafy.backend.domain.invest.stockaccount.dto;

import com.ssafy.backend.domain.invest.stockaccount.entity.GroupOrderVote;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class GroupOrderVoteResponse {
    private Long voteId;
    private Long proposalId;
    private String voterEmail;
    private String decision;
    private String votedAt;

    public static GroupOrderVoteResponse from(GroupOrderVote vote) {
        return GroupOrderVoteResponse.builder()
                .voteId(vote.getId())
                .proposalId(vote.getProposal().getId())
                .voterEmail(vote.getVoterAppUser().getEmail())
                .decision(vote.getDecision().name())
                .votedAt(vote.getVotedAt().toString())
                .build();
    }
}
