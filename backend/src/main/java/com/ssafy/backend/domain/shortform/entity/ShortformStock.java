package com.ssafy.backend.domain.shortform.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "shortform_stock")
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ShortformStock {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "shortform_id", nullable = false, length = 36)
    private String shortformId;

    @Column(name = "stock_ticker", nullable = false, length = 20)
    private String stockTicker;

    @Column(name = "stock_name", nullable = false, length = 100)
    private String stockName;

    @Column(nullable = false, length = 20)
    private String market;
}
