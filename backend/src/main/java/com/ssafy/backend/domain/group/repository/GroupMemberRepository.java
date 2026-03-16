package com.ssafy.backend.domain.group.repository;

import com.ssafy.backend.domain.group.entity.Group;
import com.ssafy.backend.domain.group.entity.GroupMember;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface GroupMemberRepository extends JpaRepository<GroupMember, Long> {

    List<GroupMember> findByGroup(Group group);

    List<GroupMember> findByUserKey(String userKey);

    Optional<GroupMember> findByGroupAndUserKey(Group group, String userKey);

    boolean existsByGroupAndUserKey(Group group, String userKey);

    long countByGroup(Group group);
}
