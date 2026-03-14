package com.ssafy.backend.domain.stock.repository;

import com.ssafy.backend.domain.stock.entity.Stock;
import com.ssafy.backend.domain.stock.entity.StockMinuteCandle;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StockMinuteCandleRepository extends JpaRepository<StockMinuteCandle, Long> {

    List<StockMinuteCandle> findByStockOrderByCandleTimeDesc(Stock stock, Pageable pageable);

    List<StockMinuteCandle> findByStockAndCandleTimeBetween(Stock stock, LocalDateTime from, LocalDateTime to);
}
