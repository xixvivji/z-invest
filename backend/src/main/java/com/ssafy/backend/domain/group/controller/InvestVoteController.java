package com.ssafy.backend.domain.group.controller;

import com.ssafy.backend.domain.group.dto.GroupVoteDetailResponse;
import com.ssafy.backend.domain.group.dto.GroupVoteSummaryResponse;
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

@Tag(name = "그룹투자", description = "그룹 투자 제안, 투표, 최종 실행 확정, 상세 조회를 처리하는 API입니다.")
@RestController
@RequestMapping("/api/group")
@RequiredArgsConstructor
public class InvestVoteController {

    private final InvestVoteService investVoteService;

    @Operation(
            summary = "그룹 투자 제안 생성",
            description = """
                    그룹 내 공동투자 안건을 생성합니다.

                    응답에는 제안 ID, 종목 정보, 제안 금액, 현재 상태가 포함됩니다.
                    제안이 생성되면 그룹 멤버들이 해당 안건에 대해 투표할 수 있습니다.
                    """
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
            description = """
                    그룹 멤버가 투자 제안에 찬성 또는 반대 의견을 입력합니다.

                    모든 멤버가 찬성하면 상태가 최종 실행 확인 대기로 변경되고,
                    한 명이라도 반대하면 제안은 거절 상태로 전환됩니다.
                    """
    )
    @PostMapping("/invest-vote/{voteId}")
    public ResponseEntity<Map<String, Object>> vote(
            @PathVariable Long voteId,
            @RequestBody Map<String, Object> body
    ) {
        String userKey = (String) body.get("userKey");
        boolean agreed = Boolean.parseBoolean(body.get("agreed").toString());
        investVoteService.vote(userKey, voteId, agreed);

        return ResponseEntity.ok(Map.of("message", "투표가 저장되었습니다."));
    }

    @Operation(
            summary = "그룹 투자 최종 실행 확정",
            description = """
                    만장일치가 완료된 투자 제안에 대해 실제 집행 여부를 최종 확정합니다.

                    confirmed=true이면 그룹 예수금에서 금액을 차감하고 실행 완료 상태로 전환합니다.
                    confirmed=false이면 제안을 취소 상태로 전환합니다.
                    """
    )
    @PostMapping("/invest-vote/{voteId}/confirm")
    public ResponseEntity<Map<String, Object>> confirmExecution(
            @PathVariable Long voteId,
            @RequestBody Map<String, Object> body
    ) {
        String userKey = (String) body.get("userKey");
        boolean confirmed = Boolean.parseBoolean(body.get("confirmed").toString());
        investVoteService.confirmExecution(userKey, voteId, confirmed);

        return ResponseEntity.ok(Map.of("message", "최종 실행 확인이 처리되었습니다."));
    }

    @Operation(
            summary = "그룹 투자 제안 목록 조회",
            description = """
                    특정 그룹의 투자 제안 목록을 최신순으로 조회합니다.

                    각 제안의 제목, 종목 정보, 제안 금액, 진행 상태, 찬성 수, 대기 수를 함께 반환합니다.
                    """
    )
    @GetMapping("/{groupId}/invest-votes")
    public ResponseEntity<List<GroupVoteSummaryResponse>> getVotes(@PathVariable Long groupId) {
        return ResponseEntity.ok(investVoteService.getVotes(groupId));
    }

    @Operation(
            summary = "그룹 투자 제안 상세 조회",
            description = """
                    특정 투자 제안의 상세 정보를 조회합니다.

                    응답에는 제안 기본 정보와 함께 멤버별 투표 상태,
                    찬성/반대/대기 인원 수, 제안 생성 시각, 최종 상태가 포함됩니다.
                    """
    )
    @GetMapping("/invest-vote/{voteId}")
    public ResponseEntity<GroupVoteDetailResponse> getVoteDetail(@PathVariable Long voteId) {
        return ResponseEntity.ok(investVoteService.getVoteDetail(voteId));
    }
}
