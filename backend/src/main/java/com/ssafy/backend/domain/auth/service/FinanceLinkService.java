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
            log.debug("Finance userKey cache hit: appUserId={}", appUser.getId());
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
            log.info("Linked existing member by email: userId={}, appUserId={}", email, appUser.getId());
            return member.getUserKey();
        }

        Map<String, Object> searchResult = memberClient.searchMember(email);
        if (searchResult.containsKey("userKey")) {
            Member member = saveAndLink(searchResult, appUser);
            log.info("Finance member found by email search: userId={}", email);
            return member.getUserKey();
        }

        Map<String, Object> createResult = memberClient.createMember(email);
        if (createResult.containsKey("userKey")) {
            Member member = saveAndLink(createResult, appUser);
            log.info("Finance member created by email: userId={}", email);
            return member.getUserKey();
        }

        String errorCode = str(createResult, "responseCode");
        if ("E4002".equals(errorCode)) {
            log.warn("Finance create returned E4002, retrying search: userId={}", email);
            Map<String, Object> retrySearch = memberClient.searchMember(email);
            if (retrySearch.containsKey("userKey")) {
                return saveAndLink(retrySearch, appUser).getUserKey();
            }

            String fallbackUserId = buildFallbackFinanceUserId(appUser);
            log.warn(
                    "Email-based finance link is inconsistent, retrying with fallback userId: email={}, fallbackUserId={}",
                    email,
                    fallbackUserId
            );
            return provisionWithFallbackUserId(appUser, fallbackUserId);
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

    private String provisionWithFallbackUserId(AppUser appUser, String fallbackUserId) {
        Optional<Member> localMember = memberRepository.findByUserId(fallbackUserId);
        if (localMember.isPresent()) {
            Member member = localMember.get();
            member.setAppUser(appUser);
            member.setFinanceLinkStatus("LINKED");
            member.setFinanceLinkedAt(LocalDateTime.now());
            memberRepository.save(member);
            return member.getUserKey();
        }

        Map<String, Object> searchResult = memberClient.searchMember(fallbackUserId);
        if (searchResult.containsKey("userKey")) {
            return saveAndLink(searchResult, appUser).getUserKey();
        }

        Map<String, Object> createResult = memberClient.createMember(fallbackUserId);
        if (createResult.containsKey("userKey")) {
            return saveAndLink(createResult, appUser).getUserKey();
        }

        throw new RuntimeException(
                "금융망 fallback userKey 확보 실패: code="
                        + str(createResult, "responseCode")
                        + ", msg="
                        + str(createResult, "responseMessage")
        );
    }

    private String buildFallbackFinanceUserId(AppUser appUser) {
        return "ssafy" + appUser.getId();
    }

    private String str(Map<String, Object> map, String key) {
        Object value = map.get(key);
        return value != null ? value.toString() : null;
    }
}
