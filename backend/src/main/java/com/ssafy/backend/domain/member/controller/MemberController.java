package com.ssafy.backend.domain.member.controller;

import com.ssafy.backend.domain.member.service.MemberService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "회원", description = "SSAFY 금융망 회원 생성, 조회, 로컬 회원 목록 조회 API입니다.")
@RestController
@RequestMapping("/api/member")
@RequiredArgsConstructor
public class MemberController {

    private final MemberService memberService;

    @Operation(
            summary = "금융망 회원 생성",
            description = "SSAFY 금융망 회원을 생성하고 userKey를 발급받습니다.",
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
                    @ApiResponse(responseCode = "200", description = "회원 생성 성공"),
                    @ApiResponse(responseCode = "400", description = "잘못된 요청 또는 중복 회원")
            }
    )
    @PostMapping
    public Map<String, Object> createMember(@RequestBody Map<String, String> req) {
        return memberService.createMember(req.get("userId"));
    }

    @Operation(
            summary = "금융망 회원 조회",
            description = "userId를 기준으로 금융망 회원 정보를 조회하고 로컬 DB에 동기화합니다.",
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
                    @ApiResponse(responseCode = "200", description = "회원 조회 성공"),
                    @ApiResponse(responseCode = "404", description = "대상 회원 없음")
            }
    )
    @PostMapping("/search")
    public Map<String, Object> searchMember(@RequestBody Map<String, String> req) {
        return memberService.searchMember(req.get("userId"));
    }

    @Operation(
            summary = "로컬 회원 목록 조회",
            description = "로컬 DB에 저장된 금융망 회원 목록을 조회합니다."
    )
    @GetMapping
    public List<Map<String, Object>> listMembers() {
        return memberService.listMembers();
    }
}
