package com.ssafy.backend.domain.invest.investmenttest.repository;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.invest.investmenttest.entity.InvestmentPropensity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface InvestmentPropensityRepository extends JpaRepository<InvestmentPropensity, Long> {
    
    /** 사용자(AppUser) 기반의 투자 성향 조회 */
    Optional<InvestmentPropensity> findByAppUser(AppUser appUser);
}
