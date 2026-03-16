package com.ssafy.backend.domain.invest.stockaccount.repository;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.invest.stockaccount.entity.StockAccount;
import com.ssafy.backend.domain.invest.stockaccount.entity.StockAccountMember;
import com.ssafy.backend.domain.invest.stockaccount.entity.StockAccountMemberStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StockAccountMemberRepository extends JpaRepository<StockAccountMember, Long> {

    Optional<StockAccountMember> findByStockAccountAndAppUser(StockAccount stockAccount, AppUser appUser);

    List<StockAccountMember> findAllByStockAccountAndStatusOrderByCreatedAtAsc(
            StockAccount stockAccount,
            StockAccountMemberStatus status
    );

    List<StockAccountMember> findAllByAppUserAndStatusOrderByCreatedAtDesc(
            AppUser appUser,
            StockAccountMemberStatus status
    );
}
