package com.hopehaven.repository;

import com.hopehaven.model.EducationRecord;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EducationRecordRepository extends JpaRepository<EducationRecord, Long> {
    boolean existsByChild_Id(Long childId);
}
