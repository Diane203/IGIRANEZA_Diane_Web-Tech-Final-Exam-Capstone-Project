package com.hopehaven.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Entity
@Table(name = "education_records")
public class EducationRecord extends ChildLinkedRecord {

    @NotBlank
    @Size(max = 140)
    private String school;

    @NotBlank
    @Size(max = 80)
    private String gradeLevel;

    @Min(0)
    @Max(100)
    private int attendancePercent;

    @Size(max = 40)
    private String term;

    public String getSchool() { return school; }
    public void setSchool(String school) { this.school = school; }
    public String getGradeLevel() { return gradeLevel; }
    public void setGradeLevel(String gradeLevel) { this.gradeLevel = gradeLevel; }
    public int getAttendancePercent() { return attendancePercent; }
    public void setAttendancePercent(int attendancePercent) { this.attendancePercent = attendancePercent; }
    public String getTerm() { return term; }
    public void setTerm(String term) { this.term = term; }
}
