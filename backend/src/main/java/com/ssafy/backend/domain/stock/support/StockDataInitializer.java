package com.ssafy.backend.domain.stock.support;

import com.ssafy.backend.domain.stock.entity.MarketType;
import com.ssafy.backend.domain.stock.entity.Stock;
import com.ssafy.backend.domain.stock.repository.StockRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@RequiredArgsConstructor
public class StockDataInitializer implements ApplicationRunner {

    private final StockRepository stockRepository;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (stockRepository.countByMarket(MarketType.KOSPI) > 0) {
            return;
        }

        stockRepository.saveAll(List.of(
                stock("005930", "Samsung Electronics", "IT Hardware"),
                stock("000660", "SK Hynix", "Semiconductor"),
                stock("005380", "Hyundai Motor", "Automobile"),
                stock("000270", "Kia", "Automobile"),
                stock("035420", "NAVER", "Internet Platform"),
                stock("035720", "Kakao", "Internet Platform"),
                stock("051910", "LG Chem", "Chemicals"),
                stock("006400", "Samsung SDI", "Battery"),
                stock("068270", "Celltrion", "Bio"),
                stock("207940", "Samsung Biologics", "Bio"),
                stock("105560", "KB Financial Group", "Financial"),
                stock("055550", "Shinhan Financial Group", "Financial"),
                stock("012330", "Hyundai Mobis", "Automobile Parts"),
                stock("086790", "Hana Financial Group", "Financial"),
                stock("003670", "POSCO Future M", "Materials")
        ));
    }

    private Stock stock(String code, String name, String sector) {
        return Stock.builder()
                .code(code)
                .name(name)
                .market(MarketType.KOSPI)
                .sector(sector)
                .active(true)
                .build();
    }
}
