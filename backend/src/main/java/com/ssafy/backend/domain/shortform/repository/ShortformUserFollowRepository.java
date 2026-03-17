package com.ssafy.backend.domain.shortform.repository;

import com.ssafy.backend.domain.profile.entity.UserFollow;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ShortformUserFollowRepository extends JpaRepository<UserFollow, Long> {

    @Query("SELECT f.followee.id FROM UserFollow f WHERE f.follower.id = :followerId")
    List<Long> findFolloweeIdsByFollowerId(@Param("followerId") Long followerId);
}
