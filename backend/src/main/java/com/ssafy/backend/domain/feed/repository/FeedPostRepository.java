package com.ssafy.backend.domain.feed.repository;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.feed.entity.FeedPost;
import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface FeedPostRepository extends JpaRepository<FeedPost, Long> {

    long countByAppUser(AppUser appUser);

    List<FeedPost> findAllByOrderByCreatedAtDesc(Pageable pageable);

    List<FeedPost> findAllByOfficialTrueOrderByCreatedAtDesc(Pageable pageable);

    List<FeedPost> findAllByAppUserOrderByCreatedAtDesc(AppUser appUser, Pageable pageable);

    List<FeedPost> findAllByAppUserInOrderByCreatedAtDesc(List<AppUser> appUsers, Pageable pageable);

    @Query("""
            select f
            from FeedPost f
            where (
                    lower(f.title) like lower(concat('%', :keyword, '%'))
                 or lower(f.content) like lower(concat('%', :keyword, '%'))
                 or lower(coalesce(f.stockCodes, '')) like lower(concat('%', :keyword, '%'))
                  )
              and (:officialOnly = false or f.official = true)
            order by f.createdAt desc
            """)
    List<FeedPost> search(
            @Param("keyword") String keyword,
            @Param("officialOnly") boolean officialOnly,
            Pageable pageable
    );
}
