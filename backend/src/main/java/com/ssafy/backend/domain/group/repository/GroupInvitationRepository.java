package com.ssafy.backend.domain.group.repository;

import com.ssafy.backend.domain.group.entity.Group;
import com.ssafy.backend.domain.group.entity.GroupInvitation;
import com.ssafy.backend.domain.group.entity.enums.InvitationStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface GroupInvitationRepository extends JpaRepository<GroupInvitation, Long> {

    List<GroupInvitation> findByInviteeUserIdAndStatus(String inviteeUserId, InvitationStatus status);
    List<GroupInvitation> findByGroupAndStatusOrderByCreatedAtDesc(Group group, InvitationStatus status);

    Optional<GroupInvitation> findByGroupAndInviteeUserIdAndStatus(Group group, String inviteeUserId, InvitationStatus status);

    boolean existsByGroupAndInviteeUserIdAndStatus(Group group, String inviteeUserId, InvitationStatus status);

    long countByGroupAndStatus(Group group, InvitationStatus status);
}
