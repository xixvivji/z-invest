package com.ssafy.backend.global.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 수시입출금 API 공통 요청 Header
 */
@Data // @Data getter/setter/toString/equals/hashCode 자동 생성
@Builder //.builder()...build() 방식으로 생성
@NoArgsConstructor // 기본생성자 생성
@AllArgsConstructor // 모든필드 받는 생성자 생성
public class SsafyRequestHeader {
    private String apiName;
    private String transmissionDate;
    private String transmissionTime;
    private String institutionCode;
    private String fintechAppNo;
    private String apiServiceCode;
    private String institutionTransactionUniqueNo;
    private String apiKey;
    private String userKey; // userKey 필요 없는 API는 null
}

/*
장점

코드량 크게 줄어듦
getter/setter/생성자/toString 자동 생성
DTO 작성 속도 빠름
단순 전달 객체 만들 때 효율적
가독성 좋아짐

단점

@Data가 너무 많은 걸 생성
setter까지 열려서 객체가 쉽게 변경됨(불변성 약함)
의도치 않은 equals/hashCode 위험
엔티티에서 쓰면 프록시/식별자 문제로 버그 가능
toString 민감정보 노출 가능
로그에 비밀번호/토큰 찍힐 수 있음
생성자 남발

 */