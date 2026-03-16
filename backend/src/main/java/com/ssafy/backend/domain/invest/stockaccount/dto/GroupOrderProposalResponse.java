package com.ssafy.backend.domain.invest.stockaccount.dto;

import com.ssafy.backend.domain.invest.stockaccount.entity.GroupOrderProposal;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class GroupOrderProposalResponse {
    private Long proposalId;
    private Long stockAccountId;
    private String proposerEmail;
    private String stockCode;
    private String stockName;
    private String side;
    private String orderType;
    private long quantity;
    private Long requestedPrice;
    private String status;
    private String note;
    private String createdAt;

    public static GroupOrderProposalResponse from(GroupOrderProposal proposal) {
        return GroupOrderProposalResponse.builder()
                .proposalId(proposal.getId())
                .stockAccountId(proposal.getStockAccount().getId())
                .proposerEmail(proposal.getProposerAppUser().getEmail())
                .stockCode(proposal.getStock().getCode())
                .stockName(proposal.getStock().getName())
                .side(proposal.getSide().name())
                .orderType(proposal.getOrderType().name())
                .quantity(proposal.getQuantity())
                .requestedPrice(proposal.getRequestedPrice())
                .status(proposal.getStatus().name())
                .note(proposal.getNote())
                .createdAt(proposal.getCreatedAt().toString())
                .build();
    }
}
