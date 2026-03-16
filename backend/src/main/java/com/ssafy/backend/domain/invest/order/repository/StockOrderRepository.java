package com.ssafy.backend.domain.invest.order.repository;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.invest.order.entity.StockOrder;
import com.ssafy.backend.domain.invest.stockaccount.entity.StockAccount;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StockOrderRepository extends JpaRepository<StockOrder, Long> {

    List<StockOrder> findAllByAppUserOrderByOrderedAtDesc(AppUser appUser);

    List<StockOrder> findAllByStockAccountOrderByOrderedAtDesc(StockAccount stockAccount);
}
