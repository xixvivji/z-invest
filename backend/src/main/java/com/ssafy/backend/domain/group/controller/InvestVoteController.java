package com.ssafy.backend.domain.group.controller;

import com.ssafy.backend.domain.group.entity.InvestVote;
import com.ssafy.backend.domain.group.service.InvestVoteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.tags.Tag;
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

@Tag(name = "Group Investment", description = "그룹 공동 투자 제안, 투표, 최종 실행 확정 API")
@RestController
@RequestMapping("/api/group")
@RequiredArgsConstructor
public class InvestVoteController {

    private final InvestVoteService investVoteService;

    @Operation(
            summary = "그룹 투자 제안 생성",
            description = "그룹 멤버가 종목 투자 제안을 등록합니다. 제안 등록 후 그룹 멤버 전원이 투표할 수 있습니다.",
            requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
                    content = @Content(examples = @ExampleObject(value = """
                            {
                              "userKey": "cf1d49ba-663b-495d-9227-fc2643aa7c5e",
                              "title": "삼성전자 매수 제안",
                              "stockCode": "005930",
                              "stockName": "삼성전자",
                              "amount": 100000,
                              "reason": "분할 매수 타이밍으로 판단"
                            }
                            """))
            )
    )
    @PostMapping("/{groupId}/invest")
    public ResponseEntity<Map<String, Object>> propose(
            @PathVariable Long groupId,
            @RequestBody Map<String, Object> body
    ) {
        String userKey = (String) body.get("userKey");
        String title = (String) body.get("title");
        String stockCode = (String) body.get("stockCode");
        String stockName = (String) body.get("stockName");
        Long amount = Long.valueOf(body.get("amount").toString());
        String reason = (String) body.getOrDefault("reason", null);

        InvestVote vote = investVoteService.propose(userKey, groupId, title, stockCode, stockName, amount, reason);

        return ResponseEntity.ok(Map.of(
                "voteId", vote.getId(),
                "groupId", groupId,
                "title", vote.getTitle(),
                "stockCode", vote.getStockCode(),
                "stockName", vote.getStockName(),
                "amount", vote.getAmount(),
                "status", vote.getStatus().name()
        ));
    }

    @Operation(
            summary = "그룹 투자 투표",
            description = "그룹 멤버가 투자 제안에 찬성 또는 반대 투표를 진행합니다. 만장일치가 되면 최종 실행 확인 대기 상태로 전환됩니다.",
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
            @RequestBody Map<String, Object> body
    ) {
        String userKey = (String) body.get("userKey");
        boolean agreed = Boolean.parseBoolean(body.get("agreed").toString());
        investVoteService.vote(userKey, voteId, agreed);

        return ResponseEntity.ok(Map.of("message", "투표가 반영되었습니다."));
    }

    @Operation(
            summary = "그룹 투자 최종 실행 확정",
            description = "만장일치가 완료된 투자 제안에 대해 그룹 리더가 실제 실행 여부를 최종 확정합니다.",
            requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
                    content = @Content(examples = @ExampleObject(value = """
                            {
                              "userKey": "cf1d49ba-663b-495d-9227-fc2643aa7c5e",
                              "confirmed": true
                            }
                            """))
            )
    )
    @PostMapping("/invest-vote/{voteId}/confirm")
    public ResponseEntity<Map<String, Object>> confirmExecution(
            @PathVariable Long voteId,
            @RequestBody Map<String, Object> body
    ) {
        String userKey = (String) body.get("userKey");
        boolean confirmed = Boolean.parseBoolean(body.get("confirmed").toString());
        investVoteService.confirmExecution(userKey, voteId, confirmed);

        return ResponseEntity.ok(Map.of("message", "최종 실행 확인이 반영되었습니다."));
    }

    @Operation(summary = "그룹 투자 제안 목록 조회", description = "그룹에 등록된 투자 제안 목록을 최신순으로 조회합니다.")
    @GetMapping("/{groupId}/invest-votes")
    public ResponseEntity<List<InvestVote>> getVotes(@PathVariable Long groupId) {
        return ResponseEntity.ok(investVoteService.getVotes(groupId));
    }

    @Operation(summary = "그룹 투자 제안 상세 조회", description = "특정 투자 제안의 상세 정보와 현재 투표 상태를 조회합니다.")
    @GetMapping("/invest-vote/{voteId}")
    public ResponseEntity<Map<String, Object>> getVoteDetail(@PathVariable Long voteId) {
        return ResponseEntity.ok(investVoteService.getVoteDetail(voteId));
    }
}
