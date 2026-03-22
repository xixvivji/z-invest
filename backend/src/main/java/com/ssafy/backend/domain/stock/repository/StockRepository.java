package com.ssafy.backend.domain.stock.repository;

import com.ssafy.backend.domain.stock.entity.MarketType;
import com.ssafy.backend.domain.stock.entity.Stock;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface StockRepository extends JpaRepository<Stock, Long> {

    Optional<Stock> findByCodeAndMarketAndActiveTrue(String code, MarketType market);

    boolean existsByCode(String code);

    long countByMarket(MarketType market);

    List<Stock> findAllByMarket(MarketType market);

    List<Stock> findAllByMarketAndActiveTrueOrderByCodeAsc(MarketType market);

    List<Stock> findByMarketAndActiveTrueAndCodeGreaterThanOrderByCodeAsc(
            MarketType market,
            String code,
            Pageable pageable
    );

    @Query("""
            select s
            from Stock s
            where s.market = :market
              and s.active = true
              and s.sector = :sector
              and s.code <> :code
            order by s.name asc
            """)
    List<Stock> findSectorPeers(@Param("market") MarketType market,
                                @Param("sector") String sector,
                                @Param("code") String code,
                                Pageable pageable);

    @Query("""
            select s
            from Stock s
            where s.market = :market
              and s.active = true
              and (
                    :keyword = ''
                 or lower(s.name) like lower(concat('%', :keyword, '%'))
                 or s.code like concat('%', :keyword, '%')
              )
            order by
              case
                when s.code = :keyword then 0
                when lower(s.name) = lower(:keyword) then 1
                when s.code like concat(:keyword, '%') then 2
                when lower(s.name) like lower(concat(:keyword, '%')) then 3
                else 4
              end,
              s.name asc
            """)
    List<Stock> searchByKeyword(@Param("market") MarketType market,
                                @Param("keyword") String keyword,
                                Pageable pageable);
}
