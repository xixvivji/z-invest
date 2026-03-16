package com.ssafy.backend.domain.invest.stockaccount.repository;

import com.ssafy.backend.domain.invest.stockaccount.entity.GroupOrderProposal;
import com.ssafy.backend.domain.invest.stockaccount.entity.StockAccount;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GroupOrderProposalRepository extends JpaRepository<GroupOrderProposal, Long> {

    List<GroupOrderProposal> findAllByStockAccountOrderByCreatedAtDesc(StockAccount stockAccount);
}
