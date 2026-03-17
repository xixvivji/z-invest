package com.ssafy.backend.domain.shortform.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.io.Serializable;

@Embeddable
@Getter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode
public class UserTagWeightId implements Serializable {

    @Column(name = "user_id")
    private Long userId;

    @Column(name = "stock_ticker", length = 20)
    private String stockTicker;
}
