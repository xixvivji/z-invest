package com.ssafy.backend.domain.shortform.repository;

import com.ssafy.backend.domain.shortform.entity.Shortform;
import com.ssafy.backend.domain.shortform.entity.enums.ShortformStatus;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface ShortformRepository extends JpaRepository<Shortform, String> {

    List<Shortform> findByUploaderIdAndStatusOrderByCreatedAtDesc(Long uploaderId, ShortformStatus status);

    long countByUploaderId(Long uploaderId);

    // ── 유저 프로필 피드 ────────────────────────────────────────────────────

    @Query("SELECT s FROM Shortform s WHERE s.uploaderId = :uploaderId AND s.status = :status ORDER BY s.createdAt DESC")
    List<Shortform> findProfileFeedFirst(@Param("uploaderId") Long uploaderId, @Param("status") ShortformStatus status, Pageable pageable);

    @Query("SELECT s FROM Shortform s WHERE s.uploaderId = :uploaderId AND s.status = :status AND s.createdAt < :cursor ORDER BY s.createdAt DESC")
    List<Shortform> findProfileFeedNext(@Param("uploaderId") Long uploaderId, @Param("status") ShortformStatus status, @Param("cursor") LocalDateTime cursor, Pageable pageable);

    // ── OFFICIAL 피드 ───────────────────────────────────────────────────────

    @Query("SELECT s FROM Shortform s WHERE s.status = :status AND s.official = true ORDER BY s.createdAt DESC")
    List<Shortform> findOfficialFeedFirst(@Param("status") ShortformStatus status, Pageable pageable);

    @Query("SELECT s FROM Shortform s WHERE s.status = :status AND s.official = true AND s.createdAt < :cursor ORDER BY s.createdAt DESC")
    List<Shortform> findOfficialFeedNext(@Param("status") ShortformStatus status, @Param("cursor") LocalDateTime cursor, Pageable pageable);

    // ── FOLLOWING 피드 ──────────────────────────────────────────────────────

    @Query("SELECT s FROM Shortform s WHERE s.status = :status AND s.uploaderId IN :followeeIds ORDER BY s.createdAt DESC")
    List<Shortform> findFollowingFeedFirst(@Param("status") ShortformStatus status, @Param("followeeIds") List<Long> followeeIds, Pageable pageable);

    @Query("SELECT s FROM Shortform s WHERE s.status = :status AND s.uploaderId IN :followeeIds AND s.createdAt < :cursor ORDER BY s.createdAt DESC")
    List<Shortform> findFollowingFeedNext(@Param("status") ShortformStatus status, @Param("followeeIds") List<Long> followeeIds, @Param("cursor") LocalDateTime cursor, Pageable pageable);

    // ── RECOMMEND 콜드스타트 (exclusion 없음) ─────────────────────────────

    @Query("SELECT s FROM Shortform s WHERE s.status = :status AND s.uploaderId != :userId ORDER BY s.likeCount DESC, s.createdAt DESC")
    List<Shortform> findColdStartFeedFirst(@Param("status") ShortformStatus status, @Param("userId") Long userId, Pageable pageable);

    @Query("SELECT s FROM Shortform s WHERE s.status = :status AND s.uploaderId != :userId AND (s.likeCount < :cursorLikeCount OR (s.likeCount = :cursorLikeCount AND s.createdAt < :cursorCreatedAt)) ORDER BY s.likeCount DESC, s.createdAt DESC")
    List<Shortform> findColdStartFeedFirstNext(@Param("status") ShortformStatus status, @Param("userId") Long userId, @Param("cursorLikeCount") long cursorLikeCount, @Param("cursorCreatedAt") LocalDateTime cursorCreatedAt, Pageable pageable);

    // ── RECOMMEND 콜드스타트 (좋아요한 항목 제외) ─────────────────────────

    @Query("SELECT s FROM Shortform s WHERE s.status = :status AND s.uploaderId != :userId AND s.id NOT IN :excludedIds ORDER BY s.likeCount DESC, s.createdAt DESC")
    List<Shortform> findColdStartFeedWithExcludeFirst(@Param("status") ShortformStatus status, @Param("userId") Long userId, @Param("excludedIds") List<String> excludedIds, Pageable pageable);

    @Query("SELECT s FROM Shortform s WHERE s.status = :status AND s.uploaderId != :userId AND s.id NOT IN :excludedIds AND (s.likeCount < :cursorLikeCount OR (s.likeCount = :cursorLikeCount AND s.createdAt < :cursorCreatedAt)) ORDER BY s.likeCount DESC, s.createdAt DESC")
    List<Shortform> findColdStartFeedWithExcludeNext(@Param("status") ShortformStatus status, @Param("userId") Long userId, @Param("excludedIds") List<String> excludedIds, @Param("cursorLikeCount") long cursorLikeCount, @Param("cursorCreatedAt") LocalDateTime cursorCreatedAt, Pageable pageable);

    // ── RECOMMEND 개인화 추천 (UserTagWeight 기반, 좋아요 제외 없음) ────────

    @Query(nativeQuery = true, value =
            "SELECT s.id AS id, SUM(utw.weight) AS score " +
            "FROM shortform s " +
            "JOIN shortform_stock ss ON s.id = ss.shortform_id " +
            "JOIN user_tag_weight utw ON ss.stock_ticker = utw.stock_ticker AND utw.user_id = :userId " +
            "WHERE s.status = 'ACTIVE' AND s.uploader_id != :userId " +
            "GROUP BY s.id " +
            "ORDER BY score DESC, s.like_count DESC, s.created_at DESC " +
            "LIMIT :lim")
    List<ShortformScoreProjection> findPersonalizedFeedFirst(
            @Param("userId") Long userId,
            @Param("lim") int lim);

    @Query(nativeQuery = true, value =
            "SELECT s.id AS id, SUM(utw.weight) AS score " +
            "FROM shortform s " +
            "JOIN shortform_stock ss ON s.id = ss.shortform_id " +
            "JOIN user_tag_weight utw ON ss.stock_ticker = utw.stock_ticker AND utw.user_id = :userId " +
            "WHERE s.status = 'ACTIVE' AND s.uploader_id != :userId " +
            "GROUP BY s.id " +
            "HAVING (SUM(utw.weight) < :cursorScore " +
            "   OR (SUM(utw.weight) = :cursorScore AND s.like_count < :cursorLikeCount) " +
            "   OR (SUM(utw.weight) = :cursorScore AND s.like_count = :cursorLikeCount AND s.created_at < :cursorCreatedAt)) " +
            "ORDER BY score DESC, s.like_count DESC, s.created_at DESC " +
            "LIMIT :lim")
    List<ShortformScoreProjection> findPersonalizedFeedNext(
            @Param("userId") Long userId,
            @Param("cursorScore") long cursorScore,
            @Param("cursorLikeCount") long cursorLikeCount,
            @Param("cursorCreatedAt") LocalDateTime cursorCreatedAt,
            @Param("lim") int lim);

    // ── RECOMMEND 개인화 추천 (UserTagWeight 기반, 좋아요 제외 있음) ────────

    @Query(nativeQuery = true, value =
            "SELECT s.id AS id, SUM(utw.weight) AS score " +
            "FROM shortform s " +
            "JOIN shortform_stock ss ON s.id = ss.shortform_id " +
            "JOIN user_tag_weight utw ON ss.stock_ticker = utw.stock_ticker AND utw.user_id = :userId " +
            "WHERE s.status = 'ACTIVE' AND s.uploader_id != :userId AND s.id NOT IN (:excludedIds) " +
            "GROUP BY s.id " +
            "ORDER BY score DESC, s.like_count DESC, s.created_at DESC " +
            "LIMIT :lim")
    List<ShortformScoreProjection> findPersonalizedFeedWithExcludeFirst(
            @Param("userId") Long userId,
            @Param("excludedIds") List<String> excludedIds,
            @Param("lim") int lim);

    @Query(nativeQuery = true, value =
            "SELECT s.id AS id, SUM(utw.weight) AS score " +
            "FROM shortform s " +
            "JOIN shortform_stock ss ON s.id = ss.shortform_id " +
            "JOIN user_tag_weight utw ON ss.stock_ticker = utw.stock_ticker AND utw.user_id = :userId " +
            "WHERE s.status = 'ACTIVE' AND s.uploader_id != :userId AND s.id NOT IN (:excludedIds) " +
            "GROUP BY s.id " +
            "HAVING (SUM(utw.weight) < :cursorScore " +
            "   OR (SUM(utw.weight) = :cursorScore AND s.like_count < :cursorLikeCount) " +
            "   OR (SUM(utw.weight) = :cursorScore AND s.like_count = :cursorLikeCount AND s.created_at < :cursorCreatedAt)) " +
            "ORDER BY score DESC, s.like_count DESC, s.created_at DESC " +
            "LIMIT :lim")
    List<ShortformScoreProjection> findPersonalizedFeedWithExcludeNext(
            @Param("userId") Long userId,
            @Param("excludedIds") List<String> excludedIds,
            @Param("cursorScore") long cursorScore,
            @Param("cursorLikeCount") long cursorLikeCount,
            @Param("cursorCreatedAt") LocalDateTime cursorCreatedAt,
            @Param("lim") int lim);

    // ── 종목명 검색 ─────────────────────────────────────────────────────────

    @Query("SELECT DISTINCT s FROM Shortform s JOIN ShortformStock ss ON ss.shortformId = s.id WHERE s.status = :status AND ss.stockName LIKE %:keyword% ORDER BY s.likeCount DESC")
    List<Shortform> searchByStockNamePopularFirst(@Param("status") ShortformStatus status, @Param("keyword") String keyword, Pageable pageable);

    @Query("SELECT DISTINCT s FROM Shortform s JOIN ShortformStock ss ON ss.shortformId = s.id WHERE s.status = :status AND ss.stockName LIKE %:keyword% AND (s.likeCount < :cursorLikeCount OR (s.likeCount = :cursorLikeCount AND s.createdAt < :cursorCreatedAt)) ORDER BY s.likeCount DESC")
    List<Shortform> searchByStockNamePopularNext(@Param("status") ShortformStatus status, @Param("keyword") String keyword, @Param("cursorLikeCount") long cursorLikeCount, @Param("cursorCreatedAt") LocalDateTime cursorCreatedAt, Pageable pageable);

    @Query("SELECT DISTINCT s FROM Shortform s JOIN ShortformStock ss ON ss.shortformId = s.id WHERE s.status = :status AND ss.stockName LIKE %:keyword% ORDER BY s.createdAt DESC")
    List<Shortform> searchByStockNameLatestFirst(@Param("status") ShortformStatus status, @Param("keyword") String keyword, Pageable pageable);

    @Query("SELECT DISTINCT s FROM Shortform s JOIN ShortformStock ss ON ss.shortformId = s.id WHERE s.status = :status AND ss.stockName LIKE %:keyword% AND s.createdAt < :cursor ORDER BY s.createdAt DESC")
    List<Shortform> searchByStockNameLatestNext(@Param("status") ShortformStatus status, @Param("keyword") String keyword, @Param("cursor") LocalDateTime cursor, Pageable pageable);
}
