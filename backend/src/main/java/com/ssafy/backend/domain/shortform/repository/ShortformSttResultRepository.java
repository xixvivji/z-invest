package com.ssafy.backend.domain.shortform.repository;

import com.ssafy.backend.domain.shortform.entity.ShortformSttResult;
import com.ssafy.backend.domain.shortform.entity.enums.SttStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ShortformSttResultRepository extends JpaRepository<ShortformSttResult, String> {

    boolean existsByShortformIdAndStatus(String shortformId, SttStatus status);

    List<ShortformSttResult> findAllByShortformIdIn(List<String> shortformIds);

    void deleteByShortformId(String shortformId);
}
