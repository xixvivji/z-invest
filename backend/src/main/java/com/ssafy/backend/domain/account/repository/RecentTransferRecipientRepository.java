package com.ssafy.backend.domain.account.repository;

import com.ssafy.backend.domain.account.entity.RecentTransferRecipient;
import com.ssafy.backend.domain.auth.entity.AppUser;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RecentTransferRecipientRepository extends JpaRepository<RecentTransferRecipient, Long> {

    Optional<RecentTransferRecipient> findByAppUserAndRecipientAccountNo(AppUser appUser, String recipientAccountNo);

    List<RecentTransferRecipient> findAllByAppUserOrderByLastTransferredAtDesc(AppUser appUser, Pageable pageable);
}
