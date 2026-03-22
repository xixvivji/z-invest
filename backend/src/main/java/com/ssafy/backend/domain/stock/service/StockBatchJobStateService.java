package com.ssafy.backend.domain.stock.service;

import com.ssafy.backend.domain.stock.entity.StockBatchJobState;
import com.ssafy.backend.domain.stock.entity.StockBatchJobType;
import com.ssafy.backend.domain.stock.repository.StockBatchJobStateRepository;
import java.time.LocalDateTime;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class StockBatchJobStateService {

    private final StockBatchJobStateRepository stockBatchJobStateRepository;

    @Transactional
    public boolean start(StockBatchJobType jobType) {
        StockBatchJobState state = getOrCreate(jobType);
        if (state.isRunning()) {
            log.warn("Stock batch job already running: jobType={}", jobType);
            return false;
        }

        state.setRunning(true);
        state.setLastStartedAt(LocalDateTime.now());
        state.setLastMessage("STARTED");
        stockBatchJobStateRepository.save(state);
        return true;
    }

    @Transactional
    public void complete(StockBatchJobType jobType, String nextStockCode, boolean hasMore, String message) {
        StockBatchJobState state = getOrCreate(jobType);
        state.setRunning(false);
        state.setLastCompletedAt(LocalDateTime.now());
        state.setLastMessage(message);
        state.setLastStockCode(hasMore ? nextStockCode : null);
        stockBatchJobStateRepository.save(state);
    }

    @Transactional
    public void fail(StockBatchJobType jobType, String message) {
        StockBatchJobState state = getOrCreate(jobType);
        state.setRunning(false);
        state.setLastCompletedAt(LocalDateTime.now());
        state.setLastMessage(message);
        stockBatchJobStateRepository.save(state);
    }

    @Transactional(readOnly = true)
    public String getCursor(StockBatchJobType jobType) {
        return stockBatchJobStateRepository.findByJobType(jobType)
                .map(StockBatchJobState::getLastStockCode)
                .orElse(null);
    }

    @Transactional
    public StockBatchJobState getOrCreate(StockBatchJobType jobType) {
        return stockBatchJobStateRepository.findByJobType(jobType)
                .orElseGet(() -> stockBatchJobStateRepository.save(
                        StockBatchJobState.builder()
                                .jobType(jobType)
                                .running(false)
                                .lastMessage("INITIALIZED")
                                .build()
                ));
    }
}
