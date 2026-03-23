package com.ssafy.backend.domain.invest.investmenttest.dto;

import com.ssafy.backend.domain.invest.investmenttest.entity.InvestmentQuestion;
import lombok.*;

import java.util.List;
import java.util.stream.Collectors;

@Getter
@Builder
@AllArgsConstructor
public class QuestionDto {
    private Long id;
    private String axis;
    private String content;
    private List<OptionDto> options;

    public static QuestionDto from(InvestmentQuestion q) {
        return QuestionDto.builder()
                .id(q.getId())
                .axis(q.getAxis())
                .content(q.getContent())
                .options(q.getOptions().stream().map(OptionDto::from).collect(Collectors.toList()))
                .build();
    }
}

@Getter
@Builder
@AllArgsConstructor
class OptionDto {
    private Long id;
    private String title;
    private String description;
    private Double score;
    private String tone;
    private String icon;

    public static OptionDto from(com.ssafy.backend.domain.invest.investmenttest.entity.InvestmentOption o) {
        return OptionDto.builder()
                .id(o.getId())
                .title(o.getTitle())
                .description(o.getDescription())
                .score(o.getScore())
                .tone(o.getTone())
                .icon(o.getIcon())
                .build();
    }
}
