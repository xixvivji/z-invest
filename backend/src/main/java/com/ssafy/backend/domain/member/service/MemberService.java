package com.ssafy.backend.domain.member.service;

import com.ssafy.backend.domain.member.client.SsafyMemberClient;
import com.ssafy.backend.domain.member.entity.Member;
import com.ssafy.backend.domain.member.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class MemberService {

    private final SsafyMemberClient memberClient;
    private final MemberRepository memberRepository;

    /**
     * 사용자 계정 생성
     * - SSAFY API 호출 후 성공 시 로컬 DB에 저장
     */
    @Transactional
    public Map<String, Object> createMember(String userId) {
        Map<String, Object> response = memberClient.createMember(userId);

        if (response.containsKey("userKey")) {
            saveMemberFromResponse(response);
        }

        return response;
    }

    /**
     * 사용자 계정 조회
     * - SSAFY API 호출 후 성공 시 로컬 DB upsert
     */
    @Transactional
    public Map<String, Object> searchMember(String userId) {
        Map<String, Object> response = memberClient.searchMember(userId);

        if (response.containsKey("userKey")) {
            saveMemberFromResponse(response);
        }

        return response;
    }

    public Optional<Member> findByUserKey(String userKey) {
        return memberRepository.findByUserKey(userKey);
    }

    public Optional<Member> findByUserId(String userId) {
        return memberRepository.findByUserId(userId);
    }

    public List<Map<String, Object>> listMembers() {
        return memberRepository.findAll().stream()
                .map(member -> {
                    Map<String, Object> result = new LinkedHashMap<>();
                    result.put("id", member.getId());
                    result.put("userId", member.getUserId());
                    result.put("userName", member.getUserName() == null ? "" : member.getUserName());
                    result.put("institutionCode", member.getInstitutionCode() == null ? "" : member.getInstitutionCode());
                    result.put("userKey", member.getUserKey() == null ? "" : member.getUserKey());
                    result.put("financeLinkStatus", member.getFinanceLinkStatus() == null ? "" : member.getFinanceLinkStatus());
                    result.put("financeLinkedAt", member.getFinanceLinkedAt());
                    result.put("appUserId", member.getAppUser() == null ? null : member.getAppUser().getId());
                    return result;
                })
                .toList();
    }

    // ============================================================
    // 내부 유틸
    // ============================================================

    private void saveMemberFromResponse(Map<String, Object> response) {
        String userId = str(response, "userId");
        if (userId == null) return;

        Member member = memberRepository.findByUserId(userId)
                .orElse(new Member());

        member.setUserId(userId);
        String userName = response.get("userName") != null
                ? str(response, "userName")
                : str(response, "username");
        member.setUserName(userName);
        member.setInstitutionCode(str(response, "institutionCode"));
        member.setUserKey(str(response, "userKey"));
        member.setCreated(str(response, "created"));
        member.setModified(str(response, "modified"));

        memberRepository.save(member);
        log.info("Member 저장 완료: userId={}, userKey={}", userId, member.getUserKey());
    }

    private String str(Map<String, Object> map, String key) {
        Object val = map.get(key);
        return val != null ? val.toString() : null;
    }
}
