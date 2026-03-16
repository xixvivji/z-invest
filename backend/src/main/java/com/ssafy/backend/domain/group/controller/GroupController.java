package com.ssafy.backend.domain.group.controller;

import com.ssafy.backend.domain.group.service.GroupService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Tag(
        name = "그룹",
        description = "그룹 생성, 초대, 참여, 그룹 예수금 충전, 해산 투표를 처리하는 API입니다."
)
@RestController
@RequestMapping("/api/group")
@RequiredArgsConstructor
public class GroupController {

    private final GroupService groupService;

    @Operation(
            summary = "그룹 생성",
            description = """
                    새로운 그룹을 생성합니다.

                    이 API는 다음 작업을 함께 수행합니다.
                    - 그룹 기본 정보 생성
                    - 리더 멤버 자동 등록
                    - 내부 그룹 주식계좌번호 자동 발급
                    - 그룹 예수금 0원으로 초기화

                    참고:
                    - 금융망 현금계좌를 새로 발급하는 API는 아닙니다.
                    - 실제 투자 자금은 이후 그룹 예수금 충전 API를 통해 적립합니다.
                    - 리더는 최대 5개의 활성 그룹만 생성할 수 있습니다.
                    """,
            requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
                    content = @Content(examples = @ExampleObject(value = """
                            {
                              "leaderUserKey": "cf1d49ba-663b-495d-9227-fc2643aa7c5e",
                              "groupName": "싸피 14기 공동투자 모임"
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
            description = """
                    사용자가 현재 참여 중인 그룹 목록을 조회합니다.

                    조회 대상:
                    - 리더로 생성한 그룹
                    - 초대를 수락하여 참여 중인 그룹

                    제외 대상:
                    - 이미 해산된 그룹
                    """,
            parameters = @Parameter(
                    name = "userKey",
                    description = "조회할 사용자의 SSAFY 금융망 userKey",
                    required = true,
                    example = "cf1d49ba-663b-495d-9227-fc2643aa7c5e"
            )
    )
    @GetMapping
    public Object getMyGroups(@RequestParam String userKey) {
        return groupService.getMyGroups(userKey);
    }

    @Operation(
            summary = "내 계좌 목록 조회",
            description = """
                    사용자 기준으로 개인 현금계좌와 그룹 주식계좌 정보를 함께 조회합니다.

                    응답에는 다음 정보가 포함됩니다.
                    - 개인 현금계좌 정보
                    - 참여 중인 그룹의 그룹 주식계좌번호
                    - 그룹 주식계좌명
                    - 현재 그룹 예수금

                    참고:
                    - 그룹 계좌는 외부 금융망 계좌가 아니라 서비스 내부에서 관리하는 그룹 투자 계좌 개념입니다.
                    """,
            parameters = @Parameter(
                    name = "userKey",
                    description = "조회할 사용자의 SSAFY 금융망 userKey",
                    required = true,
                    example = "cf1d49ba-663b-495d-9227-fc2643aa7c5e"
            )
    )
    @GetMapping("/accounts")
    public Object getMyAccounts(@RequestParam String userKey) {
        return groupService.getMyAccounts(userKey);
    }

    @Operation(
            summary = "그룹 예수금 충전",
            description = """
                    그룹 멤버가 자신의 개인 현금계좌에서 그룹 예수금으로 금액을 충전합니다.

                    처리 흐름:
                    1. 요청 사용자가 해당 그룹 멤버인지 확인
                    2. 사용자의 PERSONAL 현금계좌에서 실제 금액 출금
                    3. 그룹 내부 예수금(cashBalance)에 금액 반영

                    참고:
                    - 그룹 예수금은 이후 공동 투자 제안이 최종 실행될 때 차감됩니다.
                    - 충전 금액은 0원보다 커야 합니다.
                    """,
            parameters = @Parameter(
                    name = "groupId",
                    description = "충전할 대상 그룹 ID",
                    required = true,
                    example = "1"
            ),
            requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
                    content = @Content(examples = @ExampleObject(value = """
                            {
                              "userKey": "cf1d49ba-663b-495d-9227-fc2643aa7c5e",
                              "amount": 100000
                            }
                            """))
            )
    )
    @PostMapping("/{groupId}/fund")
    public Object fundGroupCash(@PathVariable Long groupId, @RequestBody Map<String, Object> req) {
        long amount = Long.parseLong(req.get("amount").toString());
        return groupService.fundGroupCash(req.get("userKey").toString(), groupId, amount);
    }

    @Operation(
            summary = "그룹 초대 발송",
            description = """
                    그룹 리더가 다른 사용자를 그룹에 초대합니다.

                    제약 조건:
                    - 리더만 초대할 수 있습니다.
                    - 이미 그룹 멤버인 사용자는 다시 초대할 수 없습니다.
                    - 동일한 사용자에 대한 대기 중 초대가 있으면 중복 초대할 수 없습니다.

                    참고:
                    - inviteeUserId에는 member 테이블에 등록된 실제 userId를 사용해야 합니다.
                    """,
            parameters = @Parameter(
                    name = "groupId",
                    description = "초대할 대상 그룹 ID",
                    required = true,
                    example = "1"
            ),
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
            summary = "내 초대 목록 조회",
            description = """
                    아직 수락하거나 거절하지 않은 그룹 초대 목록을 조회합니다.

                    조회 대상:
                    - invitation 상태가 PENDING 인 초대만 반환
                    """,
            parameters = @Parameter(
                    name = "userId",
                    description = "초대를 받은 사용자의 userId",
                    required = true,
                    example = "member@ssafy.io"
            )
    )
    @GetMapping("/invitations")
    public Object getMyInvitations(@RequestParam String userId) {
        return groupService.getMyPendingInvitations(userId);
    }

    @Operation(
            summary = "그룹 초대 수락",
            description = """
                    사용자가 자신에게 온 그룹 초대를 수락합니다.

                    처리 결과:
                    - 초대 상태가 ACCEPTED 로 변경
                    - 그룹 멤버 테이블에 사용자 등록
                    """,
            parameters = @Parameter(
                    name = "invitationId",
                    description = "수락할 초대 ID",
                    required = true,
                    example = "1"
            ),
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
            summary = "그룹 초대 거절",
            description = """
                    사용자가 자신에게 온 그룹 초대를 거절합니다.

                    처리 결과:
                    - 초대 상태가 REJECTED 로 변경
                    - 그룹 멤버로 등록되지는 않습니다.
                    """,
            parameters = @Parameter(
                    name = "invitationId",
                    description = "거절할 초대 ID",
                    required = true,
                    example = "1"
            ),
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

    @Operation(
            summary = "그룹 해산 투표 시작",
            description = """
                    그룹 리더가 해산 투표를 시작합니다.

                    처리 흐름:
                    - 진행 중인 해산 투표가 없는지 확인
                    - 투표 마감일 설정
                    - 그룹 상태를 DISSOLVING 으로 변경
                    - 웹소켓 채널(`/topic/group/{groupId}/vote`)로 투표 시작 이벤트 전송

                    참고:
                    - deadlineDays 는 1일 이상 7일 이하여야 합니다.
                    """,
            parameters = @Parameter(
                    name = "groupId",
                    description = "해산 투표를 시작할 그룹 ID",
                    required = true,
                    example = "1"
            ),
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
            summary = "그룹 해산 투표",
            description = """
                    그룹 멤버가 해산 투표에 찬성 또는 반대 의견을 등록합니다.

                    처리 규칙:
                    - 그룹 멤버만 투표 가능
                    - 동일 사용자는 한 번만 투표 가능
                    - 반대표가 하나라도 나오면 해산 투표는 즉시 종료됩니다.
                    - 전원 찬성 시 그룹 해산 및 예수금 정산이 진행됩니다.
                    """,
            parameters = @Parameter(
                    name = "voteId",
                    description = "해산 투표 ID",
                    required = true,
                    example = "1"
            ),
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
