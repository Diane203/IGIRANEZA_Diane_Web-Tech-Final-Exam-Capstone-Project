package com.hopehaven.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

@Entity
@Table(name = "family_care_records")
public class FamilyCareRecord extends ChildLinkedRecord {

    @NotBlank
    @Size(max = 120)
    private String caregiverName;

    @NotBlank
    @Size(max = 60)
    private String placementType;

    private LocalDate reviewDate;

    public String getCaregiverName() { return caregiverName; }
    public void setCaregiverName(String caregiverName) { this.caregiverName = caregiverName; }
    public String getPlacementType() { return placementType; }
    public void setPlacementType(String placementType) { this.placementType = placementType; }
    public LocalDate getReviewDate() { return reviewDate; }
    public void setReviewDate(LocalDate reviewDate) { this.reviewDate = reviewDate; }

    @AssertTrue(message = "Next review date must be on or after the plan date.")
    @JsonIgnore
    public boolean isReviewDateOnOrAfterPlanDate() {
        return reviewDate == null || getRecordDate() == null || !reviewDate.isBefore(getRecordDate());
    }
}
