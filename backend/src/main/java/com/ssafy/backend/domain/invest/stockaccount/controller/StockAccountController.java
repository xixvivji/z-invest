package com.ssafy.backend.domain.invest.stockaccount.controller;

import com.ssafy.backend.domain.invest.stockaccount.dto.CreateGroupOrderProposalRequest;
import com.ssafy.backend.domain.invest.stockaccount.dto.CreateGroupStockAccountRequest;
import com.ssafy.backend.domain.invest.stockaccount.dto.GroupOrderProposalResponse;
import com.ssafy.backend.domain.invest.stockaccount.dto.GroupOrderVoteRequest;
import com.ssafy.backend.domain.invest.stockaccount.dto.GroupOrderVoteResponse;
import com.ssafy.backend.domain.invest.stockaccount.dto.InviteGroupMemberRequest;
import com.ssafy.backend.domain.invest.stockaccount.dto.StockAccountMemberResponse;
import com.ssafy.backend.domain.invest.stockaccount.dto.StockAccountResponse;
import com.ssafy.backend.domain.invest.stockaccount.service.StockAccountService;
import com.ssafy.backend.global.response.ApiResponse;
import com.ssafy.backend.global.response.ApiResponses;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "주식계좌", description = "개인 및 그룹 주식계좌 API")
@RestController
@RequestMapping("/api/v1/stock-accounts")
@RequiredArgsConstructor
public class StockAccountController {

    private final StockAccountService stockAccountService;

    @Operation(summary = "내 개인 주식계좌 조회", description = "현재 로그인 사용자의 개인 주식계좌 정보를 조회합니다.")
    @GetMapping("/personal")
    public ResponseEntity<ApiResponse<StockAccountResponse>> getPersonalStockAccount(
            @AuthenticationPrincipal String userId
    ) {
        return ApiResponses.ok(stockAccountService.getMyPersonalStockAccount(userId));
    }

    @Operation(summary = "내 그룹 주식계좌 목록 조회", description = "현재 로그인 사용자가 참여 중인 그룹 주식계좌 목록을 조회합니다.")
    @GetMapping("/groups")
    public ResponseEntity<ApiResponse<List<StockAccountResponse>>> getGroupStockAccounts(
            @AuthenticationPrincipal String userId
    ) {
        return ApiResponses.ok(stockAccountService.getMyGroupStockAccounts(userId));
    }

    @Operation(summary = "그룹 주식계좌 생성", description = "새로운 그룹 주식계좌를 생성하고 생성자를 리더로 등록합니다.")
    @PostMapping("/groups")
    public ResponseEntity<ApiResponse<StockAccountResponse>> createGroupStockAccount(
            @AuthenticationPrincipal String userId,
            @Valid @RequestBody CreateGroupStockAccountRequest request
    ) {
        return ApiResponses.created(stockAccountService.createGroupStockAccount(userId, request));
    }

    @Operation(summary = "그룹 주식계좌 멤버 초대", description = "그룹 주식계좌 리더가 이메일로 멤버를 초대합니다.")
    @PostMapping("/groups/{stockAccountId}/members/invite")
    public ResponseEntity<ApiResponse<StockAccountMemberResponse>> inviteGroupMember(
            @AuthenticationPrincipal String userId,
            @PathVariable Long stockAccountId,
            @Valid @RequestBody InviteGroupMemberRequest request
    ) {
        return ApiResponses.created(stockAccountService.inviteGroupMember(userId, stockAccountId, request));
    }

    @Operation(summary = "그룹 주식계좌 초대 수락", description = "초대받은 사용자가 그룹 주식계좌 참여를 수락합니다.")
    @PostMapping("/groups/{stockAccountId}/members/accept")
    public ResponseEntity<ApiResponse<StockAccountMemberResponse>> acceptGroupInvite(
            @AuthenticationPrincipal String userId,
            @PathVariable Long stockAccountId
    ) {
        return ApiResponses.ok(stockAccountService.acceptGroupInvite(userId, stockAccountId));
    }

    @Operation(summary = "그룹 주식계좌 멤버 조회", description = "활성 상태의 그룹 주식계좌 멤버 목록을 조회합니다.")
    @GetMapping("/groups/{stockAccountId}/members")
    public ResponseEntity<ApiResponse<List<StockAccountMemberResponse>>> getGroupMembers(
            @AuthenticationPrincipal String userId,
            @PathVariable Long stockAccountId
    ) {
        return ApiResponses.ok(stockAccountService.getGroupMembers(userId, stockAccountId));
    }

    @Operation(summary = "그룹 주문 제안 생성", description = "그룹 주식계좌에서 공동 투자용 주문 제안을 생성합니다.")
    @PostMapping("/groups/{stockAccountId}/proposals")
    public ResponseEntity<ApiResponse<GroupOrderProposalResponse>> createGroupProposal(
            @AuthenticationPrincipal String userId,
            @PathVariable Long stockAccountId,
            @Valid @RequestBody CreateGroupOrderProposalRequest request
    ) {
        return ApiResponses.created(stockAccountService.createGroupProposal(userId, stockAccountId, request));
    }

    @Operation(summary = "그룹 주문 제안 목록 조회", description = "그룹 주식계좌의 주문 제안 목록을 최신순으로 조회합니다.")
    @GetMapping("/groups/{stockAccountId}/proposals")
    public ResponseEntity<ApiResponse<List<GroupOrderProposalResponse>>> getGroupProposals(
            @AuthenticationPrincipal String userId,
            @PathVariable Long stockAccountId
    ) {
        return ApiResponses.ok(stockAccountService.getGroupProposals(userId, stockAccountId));
    }

    @Operation(summary = "그룹 주문 제안 투표", description = "그룹 멤버가 주문 제안에 찬성 또는 반대 투표를 등록합니다.")
    @PostMapping("/groups/proposals/{proposalId}/votes")
    public ResponseEntity<ApiResponse<GroupOrderVoteResponse>> voteGroupProposal(
            @AuthenticationPrincipal String userId,
            @PathVariable Long proposalId,
            @Valid @RequestBody GroupOrderVoteRequest request
    ) {
        return ApiResponses.ok(stockAccountService.voteGroupProposal(userId, proposalId, request));
    }

    @Operation(summary = "최종 투자 실행 확정", description = "만장일치가 완료된 주문 제안에 대해 최종 실행 여부를 확정합니다.")
    @PostMapping("/groups/proposals/{proposalId}/confirm-execution")
    public ResponseEntity<ApiResponse<GroupOrderProposalResponse>> confirmGroupProposalExecution(
            @AuthenticationPrincipal String userId,
            @PathVariable Long proposalId
    ) {
        return ApiResponses.ok(stockAccountService.confirmGroupProposalExecution(userId, proposalId));
    }
}
