package com.ssafy.backend.domain.group.repository;

import com.ssafy.backend.domain.group.entity.Group;
import com.ssafy.backend.domain.group.entity.enums.GroupStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface GroupRepository extends JpaRepository<Group, Long> {

    List<Group> findByLeaderUserKey(String leaderUserKey);

    long countByLeaderUserKeyAndStatusNot(String leaderUserKey, GroupStatus status);

    boolean existsByStockAccountNumber(String stockAccountNumber);
}
