package com.ssafy.backend.domain.account.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "입출금 상품 생성 요청")
public class CreateDemandDepositProductRequest {

    @NotBlank
    @Schema(description = "은행 코드", example = "001")
    private String bankCode;

    @NotBlank
    @Schema(description = "상품명", example = "SSAFY 입출금 통장")
    private String accountName;

    @NotBlank
    @Schema(description = "상품 설명", example = "테스트용 수시입출금 상품")
    private String accountDescription;
}
