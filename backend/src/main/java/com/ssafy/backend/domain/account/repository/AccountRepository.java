package com.ssafy.backend.domain.account.repository;

import com.ssafy.backend.domain.account.entity.Account;
import com.ssafy.backend.domain.account.entity.enums.AccountType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AccountRepository extends JpaRepository<Account, Long> {

    /** 계좌번호로 계좌 단건 조회 */
    Optional<Account> findByAccountNo(String accountNo);

    /** userKey에 해당하는 모든 계좌 목록 조회 */
    List<Account> findAllByUserKey(String userKey);

    /** userKey + 계좌 유형으로 단건 조회 */
    Optional<Account> findByUserKeyAndAccountType(String userKey, AccountType accountType);

    /** userKey + 계좌 유형별 계좌 수 조회 (개인 계좌 1인 1개 제한 체크) */
    long countByUserKeyAndAccountType(String userKey, AccountType accountType);

    /** 계좌번호 존재 여부 확인 */
    boolean existsByAccountNo(String accountNo);
}
