package com.hopehaven.repository;

import com.hopehaven.model.FamilyCareRecord;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FamilyCareRecordRepository extends JpaRepository<FamilyCareRecord, Long> {
    boolean existsByChild_Id(Long childId);
}
