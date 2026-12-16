package com.hopehaven.model;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record ChildRequest(
        @NotBlank @Size(max = 100) String fullName,
        @NotNull @Past LocalDate dateOfBirth,
        @NotNull Gender gender,
        @Size(max = 120) String disability,
        @Size(max = 500) String healthSummary,
        @Size(max = 120) String school,
        @Size(max = 80) String educationLevel,
        LocalDate nextReview,
        @NotNull ChildStatus status,
        @Size(max = 500) String photoUrl,
        @Size(max = 80) String familyCareStatus,
        @Size(max = 500) String familyCareNotes
) {
}
