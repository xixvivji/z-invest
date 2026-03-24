package com.ssafy.backend.domain.auth.service;

import com.ssafy.backend.domain.member.client.SsafyMemberClient;
import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.member.entity.Member;
import com.ssafy.backend.domain.member.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;

/**
 * 금융망 userKey Lazy Provisioning 서비스
 *
 * 전략 B (Lazy) 구현:
 * - SSAFY 로그인 시 금융망 API를 호출하지 않음 → 로그인 속도 보장, 금융망 장애 격리
 * - 금융 기능 진입 시점에 최초 1회만 userKey를 확보하고 DB에 저장
 *
 * Idempotent 보장:
 * 1. appUser FK로 이미 연결된 Member가 있으면 즉시 반환
 * 2. email 기준으로 기존 Member(직접 생성된 레코드) 존재하면 FK 연결 후 반환
 * 3. 금융망 조회(search) → 있으면 저장
 * 4. 금융망 생성(create) → E4002(중복) 발생 시 재조회
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class FinanceLinkService {

    private final MemberRepository memberRepository;
    private final SsafyMemberClient memberClient;

    /**
     * 로그인된 AppUser에 대한 금융망 userKey를 반환 (없으면 자동 생성)
     *
     * @param appUser 현재 로그인한 서비스 회원
     * @return 금융망 userKey
     * @throws RuntimeException 금융망 연동 실패 시 (로그인 흐름과 격리)
     */
    @Transactional
    public String getOrProvisionUserKey(AppUser appUser) {

        // 1. AppUser FK로 연결된 Member가 이미 있으면 즉시 반환
        Optional<Member> linkedMember = memberRepository.findByAppUser(appUser);
        if (linkedMember.isPresent()) {
            log.debug("금융망 userKey 캐시 hit: appUserId={}", appUser.getId());
            return linkedMember.get().getUserKey();
        }

        // 2. email 기준으로 기존 Member 존재 여부 확인 (직접 생성된 레코드 backward compat)
        String email = appUser.getEmail();
        String financeUserId = buildFinanceUserId(appUser);
        Optional<Member> byEmail = memberRepository.findByUserId(email);
        if (byEmail.isPresent()) {
            Member m = byEmail.get();
            m.setAppUser(appUser);
            m.setFinanceLinkStatus("LINKED");
            m.setFinanceLinkedAt(LocalDateTime.now());
            memberRepository.save(m);
            log.info("기존 Member와 AppUser 연결: userId={}, appUserId={}", email, appUser.getId());
            return m.getUserKey();
        }

        // 3. 금융망에서 조회 (이미 존재할 수 있음)
        Map<String, Object> searchResult = memberClient.searchMember(financeUserId);
        if (searchResult.containsKey("userKey")) {
            Member m = saveAndLink(searchResult, appUser);
            log.info("금융망 기존 회원 연동: userId={}", email);
            return m.getUserKey();
        }

        // 4. 금융망에 신규 생성
        Map<String, Object> createResult = memberClient.createMember(financeUserId);
        if (createResult.containsKey("userKey")) {
            Member m = saveAndLink(createResult, appUser);
            log.info("금융망 신규 회원 생성: userId={}", email);
            return m.getUserKey();
        }

        // 5. E4002(중복 ID) → 생성 타이밍 경합 → 재조회
        String errorCode = str(createResult, "responseCode");
        if ("E4002".equals(errorCode)) {
            log.warn("금융망 E4002 발생, 재조회 시도: userId={}", email);
            Map<String, Object> retrySearch = memberClient.searchMember(financeUserId);
            if (retrySearch.containsKey("userKey")) {
                Member m = saveAndLink(retrySearch, appUser);
                return m.getUserKey();
            }
        }

        throw new RuntimeException("금융망 userKey 확보 실패: code=" + errorCode
                + ", msg=" + str(createResult, "responseMessage"));
    }

    /**
     * 현재 로그인한 AppUser의 금융망 연동 정보 조회 (없으면 null)
     */
    @Transactional(readOnly = true)
    public Member getLinkedMember(AppUser appUser) {
        return memberRepository.findByAppUser(appUser)
                .orElse(memberRepository.findByUserId(appUser.getEmail()).orElse(null));
    }

    // ── 내부 유틸 ──────────────────────────────────────────────────────────

    private Member saveAndLink(Map<String, Object> apiResponse, AppUser appUser) {
        Member member = memberRepository.findByAppUser(appUser)
                .or(() -> memberRepository.findByUserId(appUser.getEmail()))
                .orElse(new Member());
        member.setUserId(appUser.getEmail());
        String userName = apiResponse.get("userName") != null
                ? str(apiResponse, "userName")
                : str(apiResponse, "username");
        member.setUserName(userName);
        member.setInstitutionCode(str(apiResponse, "institutionCode"));
        member.setUserKey(str(apiResponse, "userKey"));
        member.setCreated(str(apiResponse, "created"));
        member.setModified(str(apiResponse, "modified"));
        member.setAppUser(appUser);
        member.setFinanceLinkStatus("LINKED");
        member.setFinanceLinkedAt(LocalDateTime.now());
        return memberRepository.save(member);
    }

    private String str(Map<String, Object> map, String key) {
        Object val = map.get(key);
        return val != null ? val.toString() : null;
    }

    private String buildFinanceUserId(AppUser appUser) {
        return "fin-" + appUser.getProviderUserId();
    }
}
