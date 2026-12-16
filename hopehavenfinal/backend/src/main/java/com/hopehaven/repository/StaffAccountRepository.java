package com.hopehaven.repository;

import com.hopehaven.model.StaffAccount;
import com.hopehaven.model.AccountRole;
import com.hopehaven.model.AccountStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface StaffAccountRepository extends JpaRepository<StaffAccount, Long> {
    Optional<StaffAccount> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    long countByRoleAndStatus(AccountRole role, AccountStatus status);
}
