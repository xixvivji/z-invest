package com.ssafy.backend.domain.stock.repository;

import com.ssafy.backend.domain.stock.entity.Stock;
import com.ssafy.backend.domain.stock.entity.StockDailyCandle;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StockDailyCandleRepository extends JpaRepository<StockDailyCandle, Long> {

    List<StockDailyCandle> findByStockOrderByTradeDateDesc(Stock stock, Pageable pageable);

    List<StockDailyCandle> findByStockAndTradeDateBetween(Stock stock, LocalDate from, LocalDate to);
}
