package com.ssafy.backend.domain.invest.account.repository;

import com.ssafy.backend.domain.account.entity.Account;
import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.invest.account.entity.InvestmentAccount;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InvestmentAccountRepository extends JpaRepository<InvestmentAccount, Long> {

    Optional<InvestmentAccount> findByAppUser(AppUser appUser);

    Optional<InvestmentAccount> findByCashAccount(Account cashAccount);

    boolean existsByAppUser(AppUser appUser);
}
