package com.ssafy.backend.domain.shortform.repository;

import com.ssafy.backend.domain.shortform.entity.ShortformStock;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ShortformStockRepository extends JpaRepository<ShortformStock, Long> {

    List<ShortformStock> findByShortformId(String shortformId);

    void deleteByShortformId(String shortformId);
}
