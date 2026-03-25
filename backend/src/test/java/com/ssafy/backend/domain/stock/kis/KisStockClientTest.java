package com.ssafy.backend.domain.stock.kis;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.backend.domain.stock.dto.StockPriceResponse;
import com.ssafy.backend.domain.stock.entity.MarketType;
import com.ssafy.backend.domain.stock.entity.Stock;
import com.ssafy.backend.global.config.KisProperties;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.web.client.RestTemplate;

class KisStockClientTest {
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Test
    void getCurrentPrice_preservesNegativeNetBuyQuantities() throws Exception {
        KisProperties kisProperties = new KisProperties();
        kisProperties.setBaseUrl("https://example.com");
        kisProperties.setAppKey("app-key");
        kisProperties.setAppSecret("app-secret");

        KisTokenService kisTokenService = mock(KisTokenService.class);
        when(kisTokenService.getAccessToken()).thenReturn("access-token");

        RestTemplate restTemplate = mock(RestTemplate.class);
        when(restTemplate.exchange(
                anyString(),
                eq(HttpMethod.GET),
                any(HttpEntity.class),
                eq(JsonNode.class)
        )).thenReturn(ResponseEntity.ok(currentPriceBody()));

        KisStockClient client = new KisStockClient(kisProperties, kisTokenService, restTemplate);

        StockPriceResponse response = client.getCurrentPrice(
                Stock.builder()
                        .code("005930")
                        .name("삼성전자")
                        .market(MarketType.KOSPI)
                        .sector("IT Hardware")
                        .build()
        );

        assertThat(response.getForeignNetBuyQuantity()).isEqualTo(-12_340L);
        assertThat(response.getInstitutionNetBuyQuantity()).isEqualTo(-5_210L);
    }

    private JsonNode currentPriceBody() throws Exception {
        return objectMapper.readTree("""
                {
                  "rt_cd": "0",
                  "output": {
                    "prdy_vrss": "1200",
                    "stck_prpr": "73500",
                    "prdy_ctrt": "1.66",
                    "stck_oprc": "72100",
                    "stck_hgpr": "73800",
                    "stck_lwpr": "72000",
                    "stck_sdpr": "72300",
                    "acml_vol": "15432012",
                    "acml_tr_pbmn": "1134023400000",
                    "frgn_ntby_qty": " −12,340 ",
                    "orgn_ntby_qty": "－5,210",
                    "hts_avls": "438000000000000",
                    "per": "18.42",
                    "pbr": "1.42",
                    "eps": "3998",
                    "bps": "51822",
                    "w52_hgpr": "81000",
                    "w52_lwpr": "61000"
                  }
                }
                """);
    }
}
