package com.ssafy.backend.domain.shortform.repository;

/**
 * 개인화 추천 쿼리 결과 프로젝션
 * Native Query: SELECT s.id, SUM(utw.weight) as score
 */
public interface ShortformScoreProjection {
    String getId();
    Long getScore();
}
