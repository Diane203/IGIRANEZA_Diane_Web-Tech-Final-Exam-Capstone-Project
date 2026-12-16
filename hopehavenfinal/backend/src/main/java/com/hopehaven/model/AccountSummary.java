package com.hopehaven.model;

public record AccountSummary(Long id, String fullName, String email, AccountRole role, AccountStatus status) {
    public static AccountSummary from(StaffAccount account) {
        return new AccountSummary(
                account.getId(), account.getFullName(), account.getEmail(), account.getRole(), account.getStatus());
    }
}
