package com.ssafy.backend.domain.invest.stockaccount.entity;

public enum GroupOrderProposalStatus {
    PENDING_VOTE,
    REJECTED,
    UNANIMOUS_APPROVED,
    AWAITING_EXECUTION_CONFIRM,
    EXECUTION_CONFIRMED,
    EXECUTED,
    EXECUTION_CANCELED
}
