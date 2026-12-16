package com.hopehaven.controller;

import com.hopehaven.model.*;
import com.hopehaven.repository.*;
import jakarta.validation.Valid;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/records")
public class RecordsController {

    private final HealthRecordRepository healthRecords;
    private final EducationRecordRepository educationRecords;
    private final CareAlertRepository alerts;
    private final StaffMemberRepository staff;
    private final DonationRecordRepository donations;
    private final SponsorRecordRepository sponsors;
    private final FamilyCareRecordRepository familyCare;
    private final ContactInquiryRepository inquiries;
    private final ChildRepository children;

    public RecordsController(HealthRecordRepository healthRecords, EducationRecordRepository educationRecords,
            CareAlertRepository alerts, StaffMemberRepository staff, DonationRecordRepository donations,
            SponsorRecordRepository sponsors, FamilyCareRecordRepository familyCare,
            ContactInquiryRepository inquiries, ChildRepository children) {
        this.healthRecords = healthRecords;
        this.educationRecords = educationRecords;
        this.alerts = alerts;
        this.staff = staff;
        this.donations = donations;
        this.sponsors = sponsors;
        this.familyCare = familyCare;
        this.inquiries = inquiries;
        this.children = children;
    }

    @GetMapping("/health")
    public List<HealthRecord> getHealthRecords() { return healthRecords.findAll(); }

    @PostMapping("/health")
    @ResponseStatus(HttpStatus.CREATED)
    public HealthRecord createHealthRecord(@Valid @RequestBody HealthRecord record) {
        attachChild(record);
        return create(record, healthRecords);
    }

    @PutMapping("/health/{id}")
    public ResponseEntity<HealthRecord> updateHealthRecord(@PathVariable Long id, @Valid @RequestBody HealthRecord record) {
        attachChild(record);
        return update(id, record, healthRecords);
    }

    @DeleteMapping("/health/{id}")
    public ResponseEntity<Void> deleteHealthRecord(@PathVariable Long id) { return delete(id, healthRecords); }

    @GetMapping("/education")
    public List<EducationRecord> getEducationRecords() { return educationRecords.findAll(); }

    @PostMapping("/education")
    @ResponseStatus(HttpStatus.CREATED)
    public EducationRecord createEducationRecord(@Valid @RequestBody EducationRecord record) {
        attachChild(record);
        return create(record, educationRecords);
    }

    @PutMapping("/education/{id}")
    public ResponseEntity<EducationRecord> updateEducationRecord(
            @PathVariable Long id, @Valid @RequestBody EducationRecord record) {
        attachChild(record);
        return update(id, record, educationRecords);
    }

    @DeleteMapping("/education/{id}")
    public ResponseEntity<Void> deleteEducationRecord(@PathVariable Long id) {
        return delete(id, educationRecords);
    }

    @GetMapping("/alerts")
    public List<CareAlert> getAlerts() { return alerts.findAll(); }

    @PostMapping("/alerts")
    @ResponseStatus(HttpStatus.CREATED)
    public CareAlert createAlert(@Valid @RequestBody CareAlert record) { return create(record, alerts); }

    @PutMapping("/alerts/{id}")
    public ResponseEntity<CareAlert> updateAlert(@PathVariable Long id, @Valid @RequestBody CareAlert record) {
        return update(id, record, alerts);
    }

    @DeleteMapping("/alerts/{id}")
    public ResponseEntity<Void> deleteAlert(@PathVariable Long id) { return delete(id, alerts); }

    @GetMapping("/staff")
    public List<StaffMember> getStaff() { return staff.findAll(); }

    @PostMapping("/staff")
    @ResponseStatus(HttpStatus.CREATED)
    public StaffMember createStaffMember(@Valid @RequestBody StaffMember record) { return create(record, staff); }

    @PutMapping("/staff/{id}")
    public ResponseEntity<StaffMember> updateStaffMember(
            @PathVariable Long id, @Valid @RequestBody StaffMember record) {
        return update(id, record, staff);
    }

    @DeleteMapping("/staff/{id}")
    public ResponseEntity<Void> deleteStaffMember(@PathVariable Long id) { return delete(id, staff); }

    @GetMapping("/donations")
    public List<DonationRecord> getDonations() { return donations.findAll(); }

    @PostMapping("/donations")
    @ResponseStatus(HttpStatus.CREATED)
    public DonationRecord createDonation(@Valid @RequestBody DonationRecord record) {
        return create(record, donations);
    }

    @PutMapping("/donations/{id}")
    public ResponseEntity<DonationRecord> updateDonation(
            @PathVariable Long id, @Valid @RequestBody DonationRecord record) {
        return update(id, record, donations);
    }

    @DeleteMapping("/donations/{id}")
    public ResponseEntity<Void> deleteDonation(@PathVariable Long id) { return delete(id, donations); }

    @GetMapping("/sponsors")
    public List<SponsorRecord> getSponsors() { return sponsors.findAll(); }

    @PostMapping("/sponsors")
    @ResponseStatus(HttpStatus.CREATED)
    public SponsorRecord createSponsor(@Valid @RequestBody SponsorRecord record) { return create(record, sponsors); }

    @PutMapping("/sponsors/{id}")
    public ResponseEntity<SponsorRecord> updateSponsor(
            @PathVariable Long id, @Valid @RequestBody SponsorRecord record) {
        return update(id, record, sponsors);
    }

    @DeleteMapping("/sponsors/{id}")
    public ResponseEntity<Void> deleteSponsor(@PathVariable Long id) { return delete(id, sponsors); }

    @GetMapping("/family-care")
    public List<FamilyCareRecord> getFamilyCareRecords() { return familyCare.findAll(); }

    @PostMapping("/family-care")
    @ResponseStatus(HttpStatus.CREATED)
    public FamilyCareRecord createFamilyCareRecord(@Valid @RequestBody FamilyCareRecord record) {
        ReviewDates.requireFuture(record.getReviewDate(), null);
        attachChild(record);
        return create(record, familyCare);
    }

    @PutMapping("/family-care/{id}")
    public ResponseEntity<FamilyCareRecord> updateFamilyCareRecord(
            @PathVariable Long id, @Valid @RequestBody FamilyCareRecord record) {
        familyCare.findById(id).ifPresent(saved ->
                ReviewDates.requireFuture(record.getReviewDate(), saved.getReviewDate()));
        attachChild(record);
        return update(id, record, familyCare);
    }

    @DeleteMapping("/family-care/{id}")
    public ResponseEntity<Void> deleteFamilyCareRecord(@PathVariable Long id) {
        return delete(id, familyCare);
    }

    @GetMapping("/inquiries")
    public List<ContactInquiry> getInquiries() { return inquiries.findAll(); }

    private <T extends ManagedRecord> T create(T record, JpaRepository<T, Long> repository) {
        record.setId(null);
        return repository.save(record);
    }

    private void attachChild(ChildLinkedRecord record) {
        Long childId = record.getChildId();
        if (childId == null || childId <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A child profile is required.");
        }
        record.setChild(children.findById(childId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "The selected child profile does not exist.")));
    }

    private <T extends ManagedRecord> ResponseEntity<T> update(
            Long id, T record, JpaRepository<T, Long> repository) {
        if (!repository.existsById(id)) return ResponseEntity.notFound().build();
        record.setId(id);
        return ResponseEntity.ok(repository.save(record));
    }

    private <T extends ManagedRecord> ResponseEntity<Void> delete(
            Long id, JpaRepository<T, Long> repository) {
        if (!repository.existsById(id)) return ResponseEntity.notFound().build();
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
