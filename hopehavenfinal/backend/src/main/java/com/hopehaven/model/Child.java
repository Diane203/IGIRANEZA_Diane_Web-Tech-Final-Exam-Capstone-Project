package com.hopehaven.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Period;

@Entity
public class Child {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String fullName;
    private String name;
    private LocalDate dateOfBirth;
    private int age;
    private LocalDate admissionDate;
    @Enumerated(EnumType.STRING)
    private Gender gender;
    private String disability;
    @Column(length = 500)
    private String healthSummary;
    private String school;
    private String educationLevel;
    private LocalDate nextReview;
    @Enumerated(EnumType.STRING)
    private ChildStatus status;
    @Column(length = 500)
    private String photoUrl;
    private String familyCareStatus;
    @Column(length = 500)
    private String familyCareNotes;
    private LocalDateTime createdAt;

    public Child() {}

    @PrePersist
    void setCreatedAt() {
        if (createdAt == null) createdAt = LocalDateTime.now();
    }

    public Child(String fullName, LocalDate dateOfBirth, Gender gender, String disability,
            String healthSummary, String school, String educationLevel, LocalDate nextReview, ChildStatus status) {
        setFullName(fullName);
        setDateOfBirth(dateOfBirth);
        this.gender = gender;
        this.disability = disability;
        this.healthSummary = healthSummary;
        this.school = school;
        this.educationLevel = educationLevel;
        this.nextReview = nextReview;
        this.status = status;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getFullName() { return fullName != null ? fullName : name; }
    public void setFullName(String fullName) {
        this.fullName = fullName;
        this.name = fullName;
    }

    public String getName() { return name; }
    public void setName(String name) {
        this.name = name;
        if (this.fullName == null) this.fullName = name;
    }

    public LocalDate getDateOfBirth() { return dateOfBirth; }
    public void setDateOfBirth(LocalDate dateOfBirth) {
        this.dateOfBirth = dateOfBirth;
        if (dateOfBirth != null) this.age = Period.between(dateOfBirth, LocalDate.now()).getYears();
    }

    public int getAge() {
        // The stored value is only correct on the day it was saved, so derive it when possible.
        return dateOfBirth == null ? age : Period.between(dateOfBirth, LocalDate.now()).getYears();
    }
    public void setAge(int age) { this.age = age; }

    public LocalDate getAdmissionDate() { return admissionDate; }
    public void setAdmissionDate(LocalDate admissionDate) { this.admissionDate = admissionDate; }

    public Gender getGender() { return gender; }
    public void setGender(Gender gender) { this.gender = gender; }

    public String getDisability() { return disability; }
    public void setDisability(String disability) { this.disability = disability; }

    public String getHealthSummary() { return healthSummary; }
    public void setHealthSummary(String healthSummary) { this.healthSummary = healthSummary; }

    public String getSchool() { return school; }
    public void setSchool(String school) { this.school = school; }

    public String getEducationLevel() { return educationLevel; }
    public void setEducationLevel(String educationLevel) { this.educationLevel = educationLevel; }

    public LocalDate getNextReview() { return nextReview; }
    public void setNextReview(LocalDate nextReview) { this.nextReview = nextReview; }

    public ChildStatus getStatus() { return status; }
    public void setStatus(ChildStatus status) { this.status = status; }

    public String getPhotoUrl() { return photoUrl; }
    public void setPhotoUrl(String photoUrl) { this.photoUrl = photoUrl; }

    public String getFamilyCareStatus() { return familyCareStatus; }
    public void setFamilyCareStatus(String familyCareStatus) { this.familyCareStatus = familyCareStatus; }

    public String getFamilyCareNotes() { return familyCareNotes; }
    public void setFamilyCareNotes(String familyCareNotes) { this.familyCareNotes = familyCareNotes; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}