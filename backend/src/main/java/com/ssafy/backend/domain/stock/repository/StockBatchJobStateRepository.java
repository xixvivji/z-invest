package com.ssafy.backend.domain.stock.repository;

import com.ssafy.backend.domain.stock.entity.StockBatchJobState;
import com.ssafy.backend.domain.stock.entity.StockBatchJobType;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StockBatchJobStateRepository extends JpaRepository<StockBatchJobState, Long> {

    Optional<StockBatchJobState> findByJobType(StockBatchJobType jobType);
}
