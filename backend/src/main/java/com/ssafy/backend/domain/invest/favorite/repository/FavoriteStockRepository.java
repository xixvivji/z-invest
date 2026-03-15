package com.ssafy.backend.domain.invest.favorite.repository;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.invest.favorite.entity.FavoriteStock;
import com.ssafy.backend.domain.stock.entity.Stock;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FavoriteStockRepository extends JpaRepository<FavoriteStock, Long> {

    List<FavoriteStock> findAllByAppUserOrderByCreatedAtDesc(AppUser appUser);

    Optional<FavoriteStock> findByAppUserAndStock(AppUser appUser, Stock stock);

    boolean existsByAppUserAndStock(AppUser appUser, Stock stock);

    void deleteByAppUserAndStock(AppUser appUser, Stock stock);
}