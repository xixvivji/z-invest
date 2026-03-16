package com.ssafy.backend.domain.invest.stockaccount.dto;

import com.ssafy.backend.domain.invest.stockaccount.entity.GroupOrderVoteDecision;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class GroupOrderVoteRequest {

    @NotNull(message = "Vote decision is required.")
    private GroupOrderVoteDecision decision;
}
