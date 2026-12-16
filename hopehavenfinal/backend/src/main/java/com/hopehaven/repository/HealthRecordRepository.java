package com.hopehaven.repository;

import com.hopehaven.model.HealthRecord;
import org.springframework.data.jpa.repository.JpaRepository;

public interface HealthRecordRepository extends JpaRepository<HealthRecord, Long> {
    boolean existsByChild_Id(Long childId);
}
