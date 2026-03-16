package com.ssafy.backend.domain.group.controller;

import com.ssafy.backend.domain.group.service.GroupService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Tag(name = "3. 모임 API", description = "모임 생성/초대/해지 투표 관리 - 리더 명의 모임통장, 최대 5개, 만장일치 해지")
@RestController
@RequestMapping("/api/group")
@RequiredArgsConstructor
public class GroupController {

    private final GroupService groupService;

    // ============================================================
    // 모임 관리
    // ============================================================

    @Operation(
        summary = "모임 생성",
        description = "새 모임을 생성합니다.\n\n" +
                      "- 리더 기준 활성 모임 최대 5개 제한\n" +
                      "- 모임통장은 싸피은행(999)으로 자동 발급됩니다. 계좌번호 입력 불필요\n" +
                      "- 모임 생성 시 리더는 자동으로 멤버에 포함됩니다.",
        requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
            content = @Content(examples = @ExampleObject(value = """
                {
                  "leaderUserKey": "cf1d49ba-663b-495d-9227-fc2643aa7c5e",
                  "groupName": "싸피 14기 모임통장"
                }
                """))
        )
    )
    @PostMapping
    public Object createGroup(@RequestBody Map<String, String> req) {
        return groupService.createGroup(req.get("leaderUserKey"), req.get("groupName"));
    }

    @Operation(
        summary = "내 모임 목록 조회",
        description = "해당 userKey가 멤버로 참여 중인 모임 목록을 반환합니다. 해지된 모임은 제외됩니다.",
        parameters = @Parameter(name = "userKey", description = "사용자 userKey", required = true,
                example = "cf1d49ba-663b-495d-9227-fc2643aa7c5e")
    )
    @GetMapping
    public Object getMyGroups(@RequestParam String userKey) {
        return groupService.getMyGroups(userKey);
    }

    @Operation(
        summary = "내 계좌 전체 조회",
        description = "개인 계좌 + 참여 중인 모임 계좌를 함께 반환합니다.",
        parameters = @Parameter(name = "userKey", description = "사용자 userKey", required = true,
                example = "cf1d49ba-663b-495d-9227-fc2643aa7c5e")
    )
    @GetMapping("/accounts")
    public Object getMyAccounts(@RequestParam String userKey) {
        return groupService.getMyAccounts(userKey);
    }

    // ============================================================
    // 초대
    // ============================================================

    @Operation(
        summary = "모임 초대 발송 (리더 전용)",
        description = "리더가 특정 사용자를 모임에 초대합니다.",
        parameters = @Parameter(name = "groupId", description = "모임 ID", required = true),
        requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
            content = @Content(examples = @ExampleObject(value = """
                {
                  "leaderUserKey": "cf1d49ba-663b-495d-9227-fc2643aa7c5e",
                  "inviteeUserId": "member@ssafy.io"
                }
                """))
        )
    )
    @PostMapping("/{groupId}/invite")
    public Object invite(@PathVariable Long groupId, @RequestBody Map<String, String> req) {
        return groupService.invite(req.get("leaderUserKey"), groupId, req.get("inviteeUserId"));
    }

    @Operation(
        summary = "내 초대 목록 조회 (대기 중)",
        description = "나에게 온 PENDING 상태의 초대 목록을 조회합니다.",
        parameters = @Parameter(name = "userId", description = "사용자 이메일(userId)", required = true,
                example = "member@ssafy.io")
    )
    @GetMapping("/invitations")
    public Object getMyInvitations(@RequestParam String userId) {
        return groupService.getMyPendingInvitations(userId);
    }

    @Operation(
        summary = "초대 수락",
        description = "초대를 수락하고 모임 멤버로 등록됩니다.",
        parameters = @Parameter(name = "invitationId", description = "초대 ID", required = true),
        requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
            content = @Content(examples = @ExampleObject(value = """
                {
                  "userKey": "member-user-key-here"
                }
                """))
        )
    )
    @PostMapping("/invitations/{invitationId}/accept")
    public Object acceptInvitation(@PathVariable Long invitationId, @RequestBody Map<String, String> req) {
        return groupService.acceptInvitation(req.get("userKey"), invitationId);
    }

    @Operation(
        summary = "초대 거절",
        description = "초대를 거절합니다.",
        parameters = @Parameter(name = "invitationId", description = "초대 ID", required = true),
        requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
            content = @Content(examples = @ExampleObject(value = """
                {
                  "userKey": "member-user-key-here"
                }
                """))
        )
    )
    @PostMapping("/invitations/{invitationId}/reject")
    public Object rejectInvitation(@PathVariable Long invitationId, @RequestBody Map<String, String> req) {
        groupService.rejectInvitation(req.get("userKey"), invitationId);
        return Map.of("result", "rejected");
    }

    // ============================================================
    // 해지 투표
    // ============================================================

    @Operation(
        summary = "해지 투표 시작 (리더 전용)",
        description = "모임 해지 투표를 시작합니다.\n\n" +
                      "- `deadlineDays`: 투표 기간 (1~7일)\n\n" +
                      "**투표 시작 시 WebSocket `/topic/group/{groupId}/vote` 로 `VOTE_STARTED` 이벤트가 브로드캐스트됩니다.**",
        parameters = @Parameter(name = "groupId", description = "모임 ID", required = true),
        requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
            content = @Content(examples = @ExampleObject(value = """
                {
                  "leaderUserKey": "cf1d49ba-663b-495d-9227-fc2643aa7c5e",
                  "deadlineDays": 3
                }
                """))
        )
    )
    @PostMapping("/{groupId}/dissolve")
    public Object proposeDissolution(@PathVariable Long groupId, @RequestBody Map<String, Object> req) {
        int days = Integer.parseInt(req.get("deadlineDays").toString());
        return groupService.proposeDissolution(req.get("leaderUserKey").toString(), groupId, days);
    }

    @Operation(
        summary = "해지 투표 참여",
        description = "진행 중인 해지 투표에 참여합니다.\n\n" +
                      "- `agreed: true` → 해지 동의\n" +
                      "- `agreed: false` → 반대 → 투표 즉시 무효\n\n" +
                      "**투표 후 WebSocket `/topic/group/{groupId}/vote` 로 실시간 결과가 브로드캐스트됩니다.**\n\n" +
                      "| 상황 | event 값 |\n" +
                      "|------|----------|\n" +
                      "| 투표 진행 중 | `VOTE_UPDATED` |\n" +
                      "| 반대표 또는 만료 | `VOTE_REJECTED` |\n" +
                      "| 만장일치 가결 | `VOTE_APPROVED` |",
        parameters = @Parameter(name = "voteId", description = "해지 투표 ID", required = true),
        requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
            content = @Content(examples = @ExampleObject(value = """
                {
                  "userKey": "member-user-key-here",
                  "agreed": true
                }
                """))
        )
    )
    @PostMapping("/vote/{voteId}")
    public Object vote(@PathVariable Long voteId, @RequestBody Map<String, Object> req) {
        boolean agreed = Boolean.parseBoolean(req.get("agreed").toString());
        groupService.vote(req.get("userKey").toString(), voteId, agreed);
        return Map.of("result", agreed ? "agreed" : "rejected");
    }
}
