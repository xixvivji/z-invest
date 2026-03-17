package com.ssafy.backend.domain.shortform.repository;

import com.ssafy.backend.domain.shortform.entity.Shortform;
import com.ssafy.backend.domain.shortform.entity.enums.ShortformStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ShortformRepository extends JpaRepository<Shortform, String> {

    List<Shortform> findByUploaderIdAndStatusOrderByCreatedAtDesc(Long uploaderId, ShortformStatus status);
}
