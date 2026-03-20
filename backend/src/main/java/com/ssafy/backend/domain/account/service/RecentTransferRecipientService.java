package com.ssafy.backend.domain.account.service;

import com.ssafy.backend.domain.account.dto.TransferRecentRecipientResponse;
import com.ssafy.backend.domain.account.entity.RecentTransferRecipient;
import com.ssafy.backend.domain.account.repository.RecentTransferRecipientRepository;
import com.ssafy.backend.domain.auth.entity.AppUser;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class RecentTransferRecipientService {

    private static final DateTimeFormatter RECENT_TRANSFERRED_AT_FORMAT =
            DateTimeFormatter.ofPattern("yyyyMMdd HHmmss");

    private final RecentTransferRecipientRepository recentTransferRecipientRepository;

    @Transactional(readOnly = true)
    public List<TransferRecentRecipientResponse> getRecentRecipients(AppUser appUser, int limit) {
        return recentTransferRecipientRepository.findAllByAppUserOrderByLastTransferredAtDesc(
                        appUser,
                        PageRequest.of(0, Math.max(1, limit))
                ).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public void saveRecentRecipient(AppUser appUser, String recipientAccountNo, String recipientName, String bankName) {
        if (recipientAccountNo == null || recipientAccountNo.isBlank()) {
            return;
        }

        RecentTransferRecipient recentRecipient = recentTransferRecipientRepository
                .findByAppUserAndRecipientAccountNo(appUser, recipientAccountNo)
                .orElseGet(() -> RecentTransferRecipient.builder()
                        .appUser(appUser)
                        .recipientAccountNo(recipientAccountNo)
                        .build());

        if (recipientName != null && !recipientName.isBlank()) {
            recentRecipient.setRecipientName(recipientName);
        }
        if (bankName != null && !bankName.isBlank()) {
            recentRecipient.setBankName(bankName);
        }
        recentRecipient.setLastTransferredAt(LocalDateTime.now());
        recentRecipient.setTransferCount(Math.max(0L, recentRecipient.getTransferCount()) + 1L);

        recentTransferRecipientRepository.save(recentRecipient);
    }

    private TransferRecentRecipientResponse toResponse(RecentTransferRecipient recipient) {
        return TransferRecentRecipientResponse.builder()
                .name(recipient.getRecipientName())
                .bankName(recipient.getBankName())
                .accountNo(recipient.getRecipientAccountNo())
                .lastTransferredAt(formatDateTime(recipient.getLastTransferredAt()))
                .build();
    }

    private String formatDateTime(LocalDateTime value) {
        return value == null ? null : value.format(RECENT_TRANSFERRED_AT_FORMAT);
    }
}
