package com.ssafy.backend.domain.auth.service;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.member.client.SsafyMemberClient;
import com.ssafy.backend.domain.member.entity.Member;
import com.ssafy.backend.domain.member.repository.MemberRepository;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class FinanceLinkService {

    private final MemberRepository memberRepository;
    private final SsafyMemberClient memberClient;

    @Transactional
    public String getOrProvisionUserKey(AppUser appUser) {
        Optional<Member> linkedMember = memberRepository.findByAppUser(appUser);
        if (linkedMember.isPresent()) {
            log.debug("금융망 userKey cache hit: appUserId={}", appUser.getId());
            return linkedMember.get().getUserKey();
        }

        String email = appUser.getEmail();

        Optional<Member> byEmail = memberRepository.findByUserId(email);
        if (byEmail.isPresent()) {
            Member member = byEmail.get();
            member.setAppUser(appUser);
            member.setFinanceLinkStatus("LINKED");
            member.setFinanceLinkedAt(LocalDateTime.now());
            memberRepository.save(member);
            log.info("기존 Member를 AppUser에 연결: userId={}, appUserId={}", email, appUser.getId());
            return member.getUserKey();
        }

        Map<String, Object> searchResult = memberClient.searchMember(email);
        if (searchResult.containsKey("userKey")) {
            Member member = saveAndLink(searchResult, appUser);
            log.info("금융망 조회 성공: userId={}", email);
            return member.getUserKey();
        }

        Map<String, Object> createResult = memberClient.createMember(email);
        if (createResult.containsKey("userKey")) {
            Member member = saveAndLink(createResult, appUser);
            log.info("금융망 신규 회원 생성: userId={}", email);
            return member.getUserKey();
        }

        String errorCode = str(createResult, "responseCode");
        if ("E4002".equals(errorCode)) {
            log.warn("금융망 E4002 발생, 재조회 시도: userId={}", email);
            Map<String, Object> retrySearch = memberClient.searchMember(email);
            if (retrySearch.containsKey("userKey")) {
                Member member = saveAndLink(retrySearch, appUser);
                return member.getUserKey();
            }

            String aliasEmail = buildFinanceAliasEmail(email);
            if (!aliasEmail.equals(email)) {
                log.warn("금융망 email 충돌 fallback 시도: originalUserId={}, aliasUserId={}", email, aliasEmail);

                Optional<Member> byAlias = memberRepository.findByUserId(aliasEmail);
                if (byAlias.isPresent()) {
                    Member member = byAlias.get();
                    member.setAppUser(appUser);
                    member.setFinanceLinkStatus("LINKED");
                    member.setFinanceLinkedAt(LocalDateTime.now());
                    memberRepository.save(member);
                    log.info("기존 alias Member를 AppUser에 연결: userId={}, appUserId={}", aliasEmail, appUser.getId());
                    return member.getUserKey();
                }

                Map<String, Object> aliasSearchResult = memberClient.searchMember(aliasEmail);
                if (aliasSearchResult.containsKey("userKey")) {
                    Member member = saveAndLink(aliasSearchResult, appUser);
                    log.info("금융망 alias 조회 성공: userId={}", aliasEmail);
                    return member.getUserKey();
                }

                Map<String, Object> aliasCreateResult = memberClient.createMember(aliasEmail);
                if (aliasCreateResult.containsKey("userKey")) {
                    Member member = saveAndLink(aliasCreateResult, appUser);
                    log.info("금융망 alias 신규 회원 생성: userId={}", aliasEmail);
                    return member.getUserKey();
                }

                throw new RuntimeException(
                        "금융망 fallback userKey 확보 실패: code="
                                + str(aliasCreateResult, "responseCode")
                                + ", msg="
                                + str(aliasCreateResult, "responseMessage")
                );
            }
        }

        throw new RuntimeException(
                "금융망 userKey 확보 실패: code="
                        + errorCode
                        + ", msg="
                        + str(createResult, "responseMessage")
        );
    }

    @Transactional(readOnly = true)
    public Member getLinkedMember(AppUser appUser) {
        return memberRepository.findByAppUser(appUser)
                .orElse(memberRepository.findByUserId(appUser.getEmail()).orElse(null));
    }

    private Member saveAndLink(Map<String, Object> apiResponse, AppUser appUser) {
        String userId = str(apiResponse, "userId");
        Member member = memberRepository.findByUserId(userId).orElse(new Member());
        member.setUserId(userId);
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
        Object value = map.get(key);
        return value != null ? value.toString() : null;
    }

    private String buildFinanceAliasEmail(String email) {
        if (email == null || email.isBlank()) {
            return "";
        }

        int atIndex = email.indexOf('@');
        if (atIndex <= 0 || atIndex == email.length() - 1) {
            return email;
        }

        String localPart = email.substring(0, atIndex);
        String domain = email.substring(atIndex);
        return localPart + "+m" + domain;
    }
}
