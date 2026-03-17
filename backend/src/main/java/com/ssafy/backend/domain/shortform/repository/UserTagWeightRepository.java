package com.ssafy.backend.domain.shortform.repository;

import com.ssafy.backend.domain.shortform.entity.UserTagWeight;
import com.ssafy.backend.domain.shortform.entity.UserTagWeightId;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface UserTagWeightRepository extends JpaRepository<UserTagWeight, UserTagWeightId> {

    List<UserTagWeight> findByIdUserIdOrderByWeightDesc(Long userId);

    void deleteByIdUserId(Long userId);
}
