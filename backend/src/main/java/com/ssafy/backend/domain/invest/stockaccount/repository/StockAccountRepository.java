package com.ssafy.backend.domain.invest.stockaccount.repository;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.invest.stockaccount.entity.StockAccount;
import com.ssafy.backend.domain.invest.stockaccount.entity.StockAccountType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StockAccountRepository extends JpaRepository<StockAccount, Long> {

    Optional<StockAccount> findByOwnerAppUserAndType(AppUser ownerAppUser, StockAccountType type);

    List<StockAccount> findAllByOwnerAppUserOrderByCreatedAtAsc(AppUser ownerAppUser);
}
