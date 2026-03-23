package com.ssafy.backend.domain.invest.order.repository;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.invest.account.entity.InvestmentAccount;
import com.ssafy.backend.domain.invest.order.entity.StockOrder;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StockOrderRepository extends JpaRepository<StockOrder, Long> {

    List<StockOrder> findAllByAppUserOrderByOrderedAtDesc(AppUser appUser);

    List<StockOrder> findAllByInvestmentAccountOrderByOrderedAtDesc(InvestmentAccount investmentAccount);

    Optional<StockOrder> findByIdAndAppUser(Long id, AppUser appUser);
}
