package com.ssafy.backend.domain.invest.holding.repository;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.invest.holding.entity.Holding;
import com.ssafy.backend.domain.invest.stockaccount.entity.StockAccount;
import com.ssafy.backend.domain.stock.entity.Stock;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface HoldingRepository extends JpaRepository<Holding, Long> {

    List<Holding> findAllByAppUserOrderByUpdatedAtDesc(AppUser appUser);

    List<Holding> findAllByStockAccountOrderByUpdatedAtDesc(StockAccount stockAccount);

    Optional<Holding> findByAppUserAndStock(AppUser appUser, Stock stock);

    Optional<Holding> findByStockAccountAndStock(StockAccount stockAccount, Stock stock);
}
