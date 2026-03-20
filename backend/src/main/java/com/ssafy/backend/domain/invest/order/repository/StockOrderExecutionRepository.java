package com.ssafy.backend.domain.invest.order.repository;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.invest.account.entity.InvestmentAccount;
import com.ssafy.backend.domain.invest.order.entity.StockOrderExecution;
import com.ssafy.backend.domain.stock.entity.Stock;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StockOrderExecutionRepository extends JpaRepository<StockOrderExecution, Long> {

    List<StockOrderExecution> findAllByStockOrderAppUserOrderByExecutedAtDesc(AppUser appUser);

    List<StockOrderExecution> findAllByStockOrderInvestmentAccountOrderByExecutedAtDesc(InvestmentAccount investmentAccount);

    List<StockOrderExecution> findAllByStockOrderAppUserAndStockOrderStockOrderByExecutedAtDesc(AppUser appUser, Stock stock
);
}
