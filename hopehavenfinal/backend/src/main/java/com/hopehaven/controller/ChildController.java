package com.hopehaven.controller;

import com.hopehaven.model.Child;
import com.hopehaven.model.ChildRequest;
import com.hopehaven.repository.ChildRepository;
import com.hopehaven.repository.EducationRecordRepository;
import com.hopehaven.repository.FamilyCareRecordRepository;
import com.hopehaven.repository.HealthRecordRepository;
import jakarta.validation.Valid;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/children")
public class ChildController {

    private final ChildRepository childRepository;
    private final HealthRecordRepository healthRecords;
    private final EducationRecordRepository educationRecords;
    private final FamilyCareRecordRepository familyCareRecords;

    public ChildController(ChildRepository childRepository, HealthRecordRepository healthRecords,
            EducationRecordRepository educationRecords, FamilyCareRecordRepository familyCareRecords) {
        this.childRepository = childRepository;
        this.healthRecords = healthRecords;
        this.educationRecords = educationRecords;
        this.familyCareRecords = familyCareRecords;
    }

    @GetMapping
    public List<Child> getAllChildren() {
        return childRepository.findAll(Sort.by(Sort.Direction.DESC, "id"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Child> getChildById(@PathVariable Long id) {
        return childRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Child createChild(@Valid @RequestBody ChildRequest request) {
        ReviewDates.requireFuture(request.nextReview(), null);
        return childRepository.save(toChild(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Child> updateChild(@PathVariable Long id, @Valid @RequestBody ChildRequest request) {
        return childRepository.findById(id)
                .map(child -> {
                    ReviewDates.requireFuture(request.nextReview(), child.getNextReview());
                    applyRequest(child, request);
                    return ResponseEntity.ok(childRepository.save(child));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteChild(@PathVariable Long id) {
        if (healthRecords.existsByChild_Id(id)
                || educationRecords.existsByChild_Id(id)
                || familyCareRecords.existsByChild_Id(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Cannot delete a child with linked care or education records.");
        }
        return childRepository.findById(id)
                .map(child -> {
                    childRepository.delete(child);
                    return ResponseEntity.noContent().<Void>build();
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    private Child toChild(ChildRequest request) {
        Child child = new Child();
        applyRequest(child, request);
        return child;
    }

    private void applyRequest(Child child, ChildRequest request) {
        child.setFullName(request.fullName());
        child.setDateOfBirth(request.dateOfBirth());
        child.setGender(request.gender());
        child.setDisability(request.disability());
        child.setHealthSummary(request.healthSummary());
        child.setSchool(request.school());
        child.setEducationLevel(request.educationLevel());
        child.setNextReview(request.nextReview());
        child.setStatus(request.status());
        child.setPhotoUrl(request.photoUrl());
        child.setFamilyCareStatus(request.familyCareStatus());
        child.setFamilyCareNotes(request.familyCareNotes());
    }
}