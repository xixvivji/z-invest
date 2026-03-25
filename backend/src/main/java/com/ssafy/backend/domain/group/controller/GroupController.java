package com.ssafy.backend.domain.group.controller;

import com.ssafy.backend.domain.group.dto.GroupCreateRequest;
import com.ssafy.backend.domain.group.dto.GroupDissolutionRequest;
import com.ssafy.backend.domain.group.dto.GroupDissolutionVoteRequest;
import com.ssafy.backend.domain.group.dto.GroupFundRequest;
import com.ssafy.backend.domain.group.dto.GroupImagePresignRequest;
import com.ssafy.backend.domain.group.dto.GroupImageUpdateRequest;
import com.ssafy.backend.domain.group.dto.GroupInvitationActionRequest;
import com.ssafy.backend.domain.group.dto.GroupInvitationCancelRequest;
import com.ssafy.backend.domain.group.dto.GroupInviteRequest;
import com.ssafy.backend.domain.group.service.GroupService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "그룹", description = "그룹 생성, 초대, 예수금 충전, 그룹 홈, 해산 투표를 처리하는 API입니다.")
@RestController
@RequestMapping("/api/group")
@RequiredArgsConstructor
public class GroupController {

    private final GroupService groupService;

    @Operation(
            summary = "그룹 생성",
            description = """
                    새로운 투자 그룹을 생성합니다.

                    처리 내용:
                    1. 그룹 기본 정보를 저장합니다.
                    2. 그룹 내부 주식계좌 번호와 이름을 생성합니다.
                    3. 그룹 예수금은 0원으로 시작합니다.
                    4. 요청한 사용자를 그룹 리더이자 첫 번째 멤버로 등록합니다.

                    그룹 생성 시점에는 외부 금융망 그룹 계좌를 만들지 않고,
                    내부 그룹 주식계좌 개념만 먼저 생성합니다.
                    """,
            requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
                    content = @Content(examples = @ExampleObject(value = """
                            {
                              "leaderUserKey": "cf1d49ba-663b-495d-9227-fc2643aa7c5e",
                              "groupName": "삼성전자 모임"
                            }
                            """))
            )
    )
    @PostMapping
    public Object createGroup(@Valid @RequestBody GroupCreateRequest request) {
        return groupService.createGroup(request);
    }

    @Operation(
            summary = "내 그룹 목록 조회",
            description = """
                    특정 userKey가 속한 그룹 목록을 조회합니다.

                    응답에는 그룹명, 리더 userKey, 그룹 주식계좌 정보, 그룹 예수금, 그룹 상태가 포함됩니다.
                    그룹 목록 화면과 참여 그룹 카드 영역에서 사용할 수 있습니다.
                    """,
            parameters = @Parameter(name = "userKey", description = "조회 대상 사용자의 SSAFY 금융망 userKey", required = true)
    )
    @GetMapping
    public Object getMyGroups(@RequestParam String userKey) {
        return groupService.getMyGroups(userKey);
    }

    @Operation(
            summary = "그룹 홈 상세 조회",
            description = """
                    그룹 홈 화면에 필요한 상세 정보를 조회합니다.

                    응답에는 그룹 기본 정보, 그룹 주식계좌 정보, 그룹 예수금,
                    멤버 목록, 최근 투자 제안 요약이 포함됩니다.
                    """,
            parameters = {
                    @Parameter(name = "groupId", description = "조회할 그룹 ID", required = true),
                    @Parameter(name = "userKey", description = "조회 요청자의 SSAFY 금융망 userKey", required = true)
            }
    )
    @GetMapping("/{groupId}")
    public Object getGroupHome(@PathVariable Long groupId, @RequestParam String userKey) {
        return groupService.getGroupHome(userKey, groupId);
    }

    @Operation(
            summary = "내 계좌 목록 조회",
            description = """
                    그룹 예수금 충전 화면에 필요한 개인 계좌 목록을 조회합니다.

                    보통 PERSONAL 계좌 목록을 반환하며,
                    그룹 자금 충전 시 출금 계좌를 선택하는 데 사용합니다.
                    """,
            parameters = @Parameter(name = "userKey", description = "조회 대상 사용자의 SSAFY 금융망 userKey", required = true)
    )
    @GetMapping("/accounts")
    public Object getMyAccounts(@RequestParam String userKey) {
        return groupService.getMyAccounts(userKey);
    }

    @Operation(
            summary = "그룹 이미지 업로드용 presigned PUT URL 발급",
            description = "그룹 커버 이미지를 직접 업로드할 수 있도록 presigned PUT URL과 S3 key를 반환합니다."
    )
    @PostMapping("/me/image/presigned")
    public Object getGroupImagePresignedUrl(
            @AuthenticationPrincipal String userId,
            @Valid @RequestBody GroupImagePresignRequest request
    ) {
        return groupService.generateGroupImagePresignedUrl(userId, request);
    }

    @Operation(
            summary = "그룹 이미지 수정",
            description = "그룹 리더가 업로드된 S3 key를 사용해 그룹 커버 이미지를 변경합니다."
    )
    @PostMapping("/{groupId}/image")
    public Object updateGroupImage(
            @PathVariable Long groupId,
            @Valid @RequestBody GroupImageUpdateRequest request
    ) {
        return groupService.updateGroupImage(request.leaderUserKey(), groupId, request.imageKey());
    }

    @Operation(
            summary = "초대 후보 목록 조회",
            description = "모임 생성 및 초대에 사용할 수 있는 검색 가능한 초대 후보 목록을 반환합니다."
    )
    @GetMapping("/invite-candidates")
    public Object getInviteCandidates(
            @AuthenticationPrincipal String userId,
            @RequestParam(required = false) String query
    ) {
        return groupService.getInviteCandidates(userId, query);
    }

    @Operation(
            summary = "그룹 예수금 충전",
            description = """
                    개인 계좌에서 그룹 예수금으로 자금을 충전합니다.

                    처리 내용:
                    1. 요청한 사용자의 개인 계좌에서 실제 출금을 수행합니다.
                    2. 출금이 성공하면 그룹 cashBalance를 증가시킵니다.
                    3. 그룹 공동투자에 사용할 내부 예수금으로 반영합니다.
                    """,
            parameters = @Parameter(name = "groupId", description = "충전 대상 그룹 ID", required = true),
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
    public Object fundGroupCash(@PathVariable Long groupId, @Valid @RequestBody GroupFundRequest request) {
        return groupService.fundGroupCash(request.userKey(), groupId, request.amount());
    }

    @Operation(
            summary = "그룹 초대 발송",
            description = """
                    그룹 리더가 특정 사용자를 그룹에 초대합니다.

                    초대 대상은 이미 금융망 회원으로 등록된 userId여야 하며,
                    발송된 초대는 수락 또는 거절 전까지 대기 상태로 유지됩니다.
                    """,
            parameters = @Parameter(name = "groupId", description = "초대 대상 그룹 ID", required = true),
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
    public Object invite(@PathVariable Long groupId, @Valid @RequestBody GroupInviteRequest request) {
        return groupService.invite(request.leaderUserKey(), groupId, request.inviteeUserId());
    }

    @Operation(
            summary = "내 초대 목록 조회",
            description = """
                    특정 userId 기준으로 아직 처리되지 않은 그룹 초대 목록을 조회합니다.

                    초대함 화면 또는 초대 수락/거절 화면에서 사용할 수 있습니다.
                    """,
            parameters = @Parameter(name = "userId", description = "조회 대상 사용자의 userId", required = true)
    )
    @GetMapping("/invitations")
    public Object getMyInvitations(@RequestParam String userId) {
        return groupService.getMyPendingInvitations(userId);
    }

    @GetMapping("/{groupId}/sent-invitations")
    public Object getPendingSentInvitations(@PathVariable Long groupId, @RequestParam String leaderUserKey) {
        return groupService.getPendingSentInvitations(leaderUserKey, groupId);
    }

    @Operation(
            summary = "그룹 초대 수락",
            description = """
                    초대받은 사용자가 그룹 초대를 수락합니다.

                    수락 시 해당 사용자는 그룹 멤버로 등록되며,
                    그룹 홈 조회와 그룹 투자 투표 흐름에 참여할 수 있게 됩니다.
                    """,
            parameters = @Parameter(name = "invitationId", description = "수락할 초대 ID", required = true)
    )
    @PostMapping("/invitations/{invitationId}/accept")
    public ResponseEntity<Void> acceptInvitation(
            @PathVariable Long invitationId,
            @Valid @RequestBody GroupInvitationActionRequest request
    ) {
        groupService.acceptInvitation(request.userKey(), invitationId);
        return ResponseEntity.ok().build();
    }

    @Operation(
            summary = "그룹 초대 거절",
            description = "초대받은 사용자가 그룹 초대를 거절합니다."
    )
    @PostMapping("/invitations/{invitationId}/reject")
    public Object rejectInvitation(
            @PathVariable Long invitationId,
            @Valid @RequestBody GroupInvitationActionRequest request
    ) {
        groupService.rejectInvitation(request.userKey(), invitationId);
        return Map.of("result", "rejected");
    }

    @PostMapping("/invitations/{invitationId}/cancel")
    public Object cancelInvitation(
            @PathVariable Long invitationId,
            @Valid @RequestBody GroupInvitationCancelRequest request
    ) {
        groupService.cancelInvitation(request.leaderUserKey(), invitationId);
        return Map.of("result", "canceled");
    }

    @Operation(
            summary = "그룹 해산 투표 시작",
            description = """
                    그룹 리더가 그룹 해산 투표를 시작합니다.

                    투표가 시작되면 그룹 상태가 해산 진행 중으로 변경되고,
                    지정한 기한 동안 멤버들이 찬반을 입력할 수 있습니다.
                    """,
            parameters = @Parameter(name = "groupId", description = "해산할 그룹 ID", required = true)
    )
    @PostMapping("/{groupId}/dissolve")
    public Object proposeDissolution(
            @PathVariable Long groupId,
            @Valid @RequestBody GroupDissolutionRequest request
    ) {
        return groupService.proposeDissolution(request.leaderUserKey(), groupId, request.deadlineDays());
    }

    @GetMapping("/{groupId}/dissolution-vote")
    public Object getDissolutionVoteDetail(@PathVariable Long groupId, @RequestParam String userKey) {
        return groupService.getLatestDissolutionVoteDetail(userKey, groupId);
    }

    @Operation(
            summary = "그룹 해산 투표",
            description = """
                    그룹 해산 투표에 찬성 또는 반대 의견을 입력합니다.

                    서비스 정책에 따라 모든 멤버 투표가 완료되면
                    그룹 상태와 예수금 정산 절차가 이어질 수 있습니다.
                    """
    )
    @PostMapping("/vote/{voteId}")
    public Object vote(@PathVariable Long voteId, @Valid @RequestBody GroupDissolutionVoteRequest request) {
        groupService.vote(request.userKey(), voteId, request.agreed());
        return Map.of("result", request.agreed() ? "agreed" : "rejected");
    }
}
