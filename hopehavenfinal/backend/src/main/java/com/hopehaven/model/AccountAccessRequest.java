package com.hopehaven.model;

import jakarta.validation.constraints.NotNull;

public record AccountAccessRequest(@NotNull AccountRole role, @NotNull AccountStatus status) {
}
