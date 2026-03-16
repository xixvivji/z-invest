package com.ssafy.backend.domain.group.controller;

import com.ssafy.backend.domain.group.entity.InvestVote;
import com.ssafy.backend.domain.group.service.InvestVoteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@Tag(name = "4. 투자 투표 API", description = "모임 내 종목 투자 제안 및 만장일치 투표")
@RestController
@RequestMapping("/api/group")
@RequiredArgsConstructor
public class InvestVoteController {

    private final InvestVoteService investVoteService;

    /**
     * 투자 제안 등록
     * POST /api/group/{groupId}/invest
     */
    @Operation(
        summary = "투자 제안 등록",
        description = "모임 멤버가 종목 투자를 제안합니다. 전원 찬성 시 모임 계좌에서 출금됩니다.",
        requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
            content = @Content(examples = @ExampleObject(value = """
                {
                  "userKey": "cf1d49ba-663b-495d-9227-fc2643aa7c5e",
                  "title": "삼성전자 투자 제안",
                  "stockCode": "005930",
                  "stockName": "삼성전자",
                  "amount": 100000,
                  "reason": "반도체 업황 회복 기대"
                }
                """))
        )
    )
    @PostMapping("/{groupId}/invest")
    public ResponseEntity<Map<String, Object>> propose(
            @PathVariable Long groupId,
            @RequestBody Map<String, Object> body) {

        String userKey   = (String) body.get("userKey");
        String title     = (String) body.get("title");
        String stockCode = (String) body.get("stockCode");
        String stockName = (String) body.get("stockName");
        Long amount      = Long.valueOf(body.get("amount").toString());
        String reason    = (String) body.getOrDefault("reason", null);

        InvestVote vote = investVoteService.propose(userKey, groupId, title, stockCode, stockName, amount, reason);

        return ResponseEntity.ok(Map.of(
                "voteId",    vote.getId(),
                "groupId",   groupId,
                "title",     vote.getTitle(),
                "stockCode", vote.getStockCode(),
                "stockName", vote.getStockName(),
                "amount",    vote.getAmount(),
                "status",    vote.getStatus().name()
        ));
    }

    /**
     * 투자 투표 참여
     * POST /api/group/invest-vote/{voteId}
     */
    @Operation(
        summary = "투자 투표 참여",
        description = "진행 중인 투자 제안에 찬성/반대 투표합니다. 반대 시 즉시 무효 처리됩니다.",
        requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
            content = @Content(examples = @ExampleObject(value = """
                {
                  "userKey": "cf1d49ba-663b-495d-9227-fc2643aa7c5e",
                  "agreed": true
                }
                """))
        )
    )
    @PostMapping("/invest-vote/{voteId}")
    public ResponseEntity<Map<String, Object>> vote(
            @PathVariable Long voteId,
            @RequestBody Map<String, Object> body) {

        String userKey = (String) body.get("userKey");
        boolean agreed = Boolean.parseBoolean(body.get("agreed").toString());
        investVoteService.vote(userKey, voteId, agreed);

        return ResponseEntity.ok(Map.of("message", "투표 완료"));
    }

    /**
     * 투자 제안 목록 조회
     * GET /api/group/{groupId}/invest-votes
     */
    @Operation(summary = "투자 제안 목록 조회", description = "모임의 전체 투자 제안 목록을 최신순으로 반환합니다.")
    @GetMapping("/{groupId}/invest-votes")
    public ResponseEntity<List<InvestVote>> getVotes(@PathVariable Long groupId) {
        return ResponseEntity.ok(investVoteService.getVotes(groupId));
    }

    /**
     * 투자 제안 단건 조회
     * GET /api/group/invest-vote/{voteId}
     */
    @Operation(summary = "투자 제안 단건 조회", description = "투자 제안 상세 정보 및 현재 찬성 수를 반환합니다.")
    @GetMapping("/invest-vote/{voteId}")
    public ResponseEntity<Map<String, Object>> getVoteDetail(@PathVariable Long voteId) {
        return ResponseEntity.ok(investVoteService.getVoteDetail(voteId));
    }
}
