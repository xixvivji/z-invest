package com.ssafy.backend.domain.group.controller;

import com.ssafy.backend.domain.group.dto.GroupVoteDetailResponse;
import com.ssafy.backend.domain.group.dto.GroupVoteSummaryResponse;
import com.ssafy.backend.domain.group.dto.InvestVoteActionRequest;
import com.ssafy.backend.domain.group.dto.InvestVoteConfirmRequest;
import com.ssafy.backend.domain.group.dto.InvestVoteCreateRequest;
import com.ssafy.backend.domain.group.entity.InvestVote;
import com.ssafy.backend.domain.group.service.InvestVoteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "그룹 투자 투표", description = "그룹 투자 제안, 투표, 실행 확정과 상세 조회 API")
@RestController
@RequestMapping("/api/group")
@RequiredArgsConstructor
public class InvestVoteController {

    private final InvestVoteService investVoteService;

    @Operation(
            summary = "그룹 투자 제안 생성",
            description = "그룹 내 투자 제안을 생성합니다."
    )
    @PostMapping("/{groupId}/invest")
    public ResponseEntity<Map<String, Object>> propose(
            @PathVariable Long groupId,
            @Valid @RequestBody InvestVoteCreateRequest request
    ) {
        InvestVote vote = investVoteService.propose(
                request.userKey(),
                groupId,
                request.title(),
                request.stockCode(),
                request.stockName(),
                request.amount(),
                request.orderType(),
                request.limitPrice(),
                request.reason()
        );

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("voteId", vote.getId());
        response.put("groupId", groupId);
        response.put("title", vote.getTitle());
        response.put("stockCode", vote.getStockCode());
        response.put("stockName", vote.getStockName());
        response.put("amount", vote.getAmount());
        response.put("orderType", vote.getOrderType().name());
        response.put("limitPrice", vote.getLimitPrice());
        response.put("status", vote.getStatus().name());

        return ResponseEntity.ok(response);
    }

    @Operation(
            summary = "그룹 투자 투표",
            description = "그룹 투자 제안에 찬반 투표를 합니다."
    )
    @PostMapping("/invest-vote/{voteId}")
    public ResponseEntity<Map<String, Object>> vote(
            @PathVariable Long voteId,
            @Valid @RequestBody InvestVoteActionRequest request
    ) {
        investVoteService.vote(request.userKey(), voteId, request.agreed());
        return ResponseEntity.ok(Map.of("message", "투표가 완료되었습니다."));
    }

    @Operation(
            summary = "그룹 투자 실행 확정",
            description = "리더가 투자 제안의 실제 실행 여부를 최종 확정합니다."
    )
    @PostMapping("/invest-vote/{voteId}/confirm")
    public ResponseEntity<Map<String, Object>> confirmExecution(
            @PathVariable Long voteId,
            @Valid @RequestBody InvestVoteConfirmRequest request
    ) {
        investVoteService.confirmExecution(request.userKey(), voteId, request.confirmed());
        return ResponseEntity.ok(Map.of("message", "실행 확정 처리가 완료되었습니다."));
    }

    @Operation(
            summary = "그룹 투자 제안 목록 조회",
            description = "특정 그룹의 투자 제안 목록을 최신순으로 조회합니다."
    )
    @GetMapping("/{groupId}/invest-votes")
    public ResponseEntity<List<GroupVoteSummaryResponse>> getVotes(@PathVariable Long groupId) {
        return ResponseEntity.ok(investVoteService.getVotes(groupId));
    }

    @Operation(
            summary = "그룹 투자 제안 상세 조회",
            description = "특정 투자 제안의 상세 정보를 조회합니다."
    )
    @GetMapping("/invest-vote/{voteId}")
    public ResponseEntity<GroupVoteDetailResponse> getVoteDetail(@PathVariable Long voteId) {
        return ResponseEntity.ok(investVoteService.getVoteDetail(voteId));
    }
}
