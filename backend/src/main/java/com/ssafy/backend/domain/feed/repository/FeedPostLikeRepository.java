package com.ssafy.backend.domain.feed.repository;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.feed.entity.FeedPost;
import com.ssafy.backend.domain.feed.entity.FeedPostLike;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface FeedPostLikeRepository extends JpaRepository<FeedPostLike, Long> {

    Optional<FeedPostLike> findByFeedPostAndAppUser(FeedPost feedPost, AppUser appUser);

    @Query("""
            select l.feedPost.id
            from FeedPostLike l
            where l.appUser = :appUser
              and l.feedPost in :feedPosts
            """)
    List<Long> findLikedFeedIdsByAppUserAndFeedPosts(
            @Param("appUser") AppUser appUser,
            @Param("feedPosts") Collection<FeedPost> feedPosts
    );
}
