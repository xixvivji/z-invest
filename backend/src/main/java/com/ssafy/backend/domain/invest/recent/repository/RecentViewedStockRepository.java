package com.ssafy.backend.domain.invest.recent.repository;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.invest.recent.entity.RecentViewedStock;
import com.ssafy.backend.domain.stock.entity.Stock;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RecentViewedStockRepository extends JpaRepository<RecentViewedStock, Long> {

    Optional<RecentViewedStock> findByAppUserAndStock(AppUser appUser, Stock stock);

    List<RecentViewedStock> findAllByAppUserOrderByLastViewedAtDesc(AppUser appUser, Pageable pageable);
}
