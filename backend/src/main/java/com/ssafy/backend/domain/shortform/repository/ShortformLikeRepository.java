package com.ssafy.backend.domain.shortform.repository;

import com.ssafy.backend.domain.shortform.entity.ShortformLike;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ShortformLikeRepository extends JpaRepository<ShortformLike, Long> {

    Optional<ShortformLike> findByShortformIdAndUserId(String shortformId, Long userId);

    boolean existsByShortformIdAndUserId(String shortformId, Long userId);

    long countByUserId(Long userId);

    @Query("SELECT l.shortformId FROM ShortformLike l WHERE l.userId = :userId")
    List<String> findShortformIdsByUserId(@Param("userId") Long userId);

    void deleteByShortformIdAndUserId(String shortformId, Long userId);

    void deleteAllByShortformId(String shortformId);
}
