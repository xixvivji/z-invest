package com.ssafy.backend.domain.member.controller;

import com.ssafy.backend.domain.member.entity.Member;
import com.ssafy.backend.domain.member.service.MemberService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@Tag(name = "1. 회원 API", description = "SSAFY 금융망 사용자 계정 생성/조회 및 userKey 확보")
@RestController
@RequestMapping("/api/member")
@RequiredArgsConstructor
public class MemberController {

    private final MemberService memberService;

    @Operation(
        summary = "사용자 계정 생성",
        description = "SSAFY 금융망에 사용자 계정을 생성합니다. 성공 시 userKey를 로컬 DB에 저장합니다.\n\n" +
                      "**에러코드**\n" +
                      "- `E4001`: 형식 오류 또는 빈 데이터\n" +
                      "- `E4002`: 이미 존재하는 userId\n" +
                      "- `E4004`: 존재하지 않는 API KEY",
        requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
            required = true,
            content = @Content(
                mediaType = "application/json",
                schema = @Schema(implementation = Map.class),
                examples = @ExampleObject(value = """
                    {
                      "userId": "test@ssafy.io"
                    }
                    """)
            )
        ),
        responses = {
            @ApiResponse(responseCode = "200", description = "성공 - userKey 포함 응답",
                content = @Content(examples = @ExampleObject(value = """
                    {
                      "userId": "test@ssafy.io",
                      "userName": "test",
                      "institutionCode": "00100",
                      "userKey": "cf1d49ba-663b-495d-9227-fc2643aa7c5e",
                      "created": "2024-03-04T12:41:30.921299+09:00",
                      "modified": "2024-03-04T12:41:30.921295+09:00"
                    }
                    """))),
            @ApiResponse(responseCode = "200", description = "실패 - 중복 userId",
                content = @Content(examples = @ExampleObject(value = """
                    {
                      "responseCode": "E4002",
                      "responseMessage": "이미 존재하는 ID"
                    }
                    """)))
        }
    )
    @PostMapping
    public Map<String, Object> createMember(@RequestBody Map<String, String> req) {
        return memberService.createMember(req.get("userId"));
    }

    @Operation(
        summary = "사용자 계정 조회",
        description = "SSAFY 금융망에서 사용자 계정 정보를 조회합니다. 성공 시 userKey를 로컬 DB에 upsert합니다.\n\n" +
                      "**에러코드**\n" +
                      "- `E4003`: 존재하지 않는 userId\n" +
                      "- `E4004`: 존재하지 않는 API KEY",
        requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
            required = true,
            content = @Content(
                mediaType = "application/json",
                examples = @ExampleObject(value = """
                    {
                      "userId": "test@ssafy.io"
                    }
                    """)
            )
        ),
        responses = {
            @ApiResponse(responseCode = "200", description = "성공",
                content = @Content(examples = @ExampleObject(value = """
                    {
                      "userId": "test@ssafy.io",
                      "userName": "test",
                      "institutionCode": "00100",
                      "userKey": "cf1d49ba-663b-495d-9227-fc2643aa7c5e",
                      "created": "2024-03-04T12:41:30.921299+09:00",
                      "modified": "2024-03-04T12:41:30.921295+09:00"
                    }
                    """))),
            @ApiResponse(responseCode = "200", description = "실패 - 존재하지 않는 userId",
                content = @Content(examples = @ExampleObject(value = """
                    {
                      "responseCode": "E4003",
                      "responseMessage": "존재하지 않는 ID"
                    }
                    """)))
        }
    )
    @PostMapping("/search")
    public Map<String, Object> searchMember(@RequestBody Map<String, String> req) {
        return memberService.searchMember(req.get("userId"));
    }

    @Operation(
        summary = "로컬 DB 회원 목록 조회",
        description = "로컬 DB에 저장된 회원 목록을 조회합니다. SSAFY API 호출 없이 DB에서 직접 반환합니다."
    )
    @GetMapping
    public List<Member> listMembers() {
        return memberService.listMembers();
    }
}
