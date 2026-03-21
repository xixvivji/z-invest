package com.ssafy.backend.domain.profile.repository;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.profile.entity.UserFollow;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserFollowRepository extends JpaRepository<UserFollow, Long> {

    int countByFollower(AppUser follower);

    int countByFollowee(AppUser followee);

    boolean existsByFollowerAndFollowee(AppUser follower, AppUser followee);

    Optional<UserFollow> findByFollowerAndFollowee(AppUser follower, AppUser followee);

    List<UserFollow> findAllByFollower(AppUser follower);

    List<UserFollow> findAllByFollowee(AppUser followee);
}
