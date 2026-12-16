package com.hopehaven.model;

import com.hopehaven.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Configuration
public class SampleRecords {

    @Bean
    @Order(2)
    CommandLineRunner loadSampleRecords(
            ChildRepository children,
            HealthRecordRepository healthRecords,
            EducationRecordRepository educationRecords,
            CareAlertRepository alerts,
            StaffMemberRepository staff,
            DonationRecordRepository donations,
            SponsorRecordRepository sponsors,
            FamilyCareRecordRepository familyCare) {
        return args -> {
            LocalDate today = LocalDate.now();
            List<Child> childProfiles = children.findAll();
            Long firstChildId = childProfiles.isEmpty() ? 1L : childProfiles.get(0).getId();
            Long secondChildId = childProfiles.size() < 2 ? firstChildId : childProfiles.get(1).getId();

            if (healthRecords.count() == 0) {
                HealthRecord checkup = new HealthRecord();
                checkup.setTitle("Annual wellbeing review");
                checkup.setDetails("Routine health review with the care team; follow-up visit planned.");
                checkup.setStatus("FOLLOW_UP");
                checkup.setRecordDate(today.minusDays(6));
                checkup.setChild(children.getReferenceById(firstChildId));
                checkup.setRecordType("Wellbeing review");
                checkup.setFollowUpDate(today.plusDays(2));
                healthRecords.save(checkup);

                HealthRecord carePlan = new HealthRecord();
                carePlan.setTitle("Allergy care plan check");
                carePlan.setDetails("Seasonal care plan reviewed with the clinic and caregiver.");
                carePlan.setStatus("CURRENT");
                carePlan.setRecordDate(today.minusDays(2));
                carePlan.setChild(children.getReferenceById(secondChildId));
                carePlan.setRecordType("Care plan");
                carePlan.setFollowUpDate(today.plusDays(28));
                healthRecords.save(carePlan);
            }

            if (educationRecords.count() == 0) {
                EducationRecord attendance = new EducationRecord();
                attendance.setTitle("Term attendance check-in");
                attendance.setDetails("Attendance is improving after the transport support plan.");
                attendance.setStatus("ON_TRACK");
                attendance.setRecordDate(today.minusDays(3));
                attendance.setChild(children.getReferenceById(firstChildId));
                attendance.setSchool("Kigali Primary School");
                attendance.setGradeLevel("Primary 4");
                attendance.setAttendancePercent(94);
                attendance.setTerm("Term 3");
                educationRecords.save(attendance);

                EducationRecord learning = new EducationRecord();
                learning.setTitle("Learning support review");
                learning.setDetails("Teacher and care team agreed on reading practice goals.");
                learning.setStatus("REVIEW");
                learning.setRecordDate(today.minusDays(1));
                learning.setChild(children.getReferenceById(secondChildId));
                learning.setSchool("Ubumwe Community School");
                learning.setGradeLevel("Primary 6");
                learning.setAttendancePercent(87);
                learning.setTerm("Term 3");
                educationRecords.save(learning);
            }

            if (alerts.count() == 0) {
                alerts.save(alert("Medication review due", "Health", "URGENT",
                        "Confirm the current care plan with the clinic team.", today.plusDays(1)));
                alerts.save(alert("Term report follow-up", "Education", "UPCOMING",
                        "Request the term progress note from the school.", today.plusDays(4)));
                alerts.save(alert("Family visit preparation", "Family care", "INFO",
                        "Confirm transport and caregiver availability.", today.plusDays(7)));
            }

            if (staff.count() == 0) {
                staff.save(staffMember("Amina Uwimana", "Child welfare officer",
                        "amina.uwimana@example.org", "ACTIVE"));
                staff.save(staffMember("Eric Ndayisaba", "Education coordinator",
                        "eric.ndayisaba@example.org", "ACTIVE"));
                staff.save(staffMember("Chantal Mukamana", "Health liaison",
                        "chantal.mukamana@example.org", "ON_LEAVE"));
            }

            if (donations.count() == 0) {
                donations.save(donation("Kigali Community Circle", "75000", "RWF",
                        "School materials", today.minusDays(5)));
                donations.save(donation("Imanzi Family Foundation", "120000", "RWF",
                        "Clinic transport fund", today.minusDays(2)));
            }

            if (sponsors.count() == 0) {
                sponsors.save(sponsor("Umurava Learning Partners", "partners@example.org",
                        "Learning materials", "50000", "ACTIVE"));
                sponsors.save(sponsor("Nyota Community Fund", "hello@example.org",
                        "Wellbeing support", "80000", "ACTIVE"));
            }

            if (familyCare.count() == 0) {
                FamilyCareRecord visit = new FamilyCareRecord();
                visit.setTitle("Kinship placement check-in");
                visit.setDetails("Monthly check-in with the caregiver and case worker.");
                visit.setStatus("SCHEDULED");
                visit.setRecordDate(today.minusDays(4));
                visit.setChild(children.getReferenceById(firstChildId));
                visit.setCaregiverName("Beatrice Mukamana");
                visit.setPlacementType("Kinship care");
                visit.setReviewDate(today.plusDays(5));
                familyCare.save(visit);
            }
        };
    }

    private CareAlert alert(String title, String category, String priority, String details, LocalDate dueDate) {
        CareAlert record = new CareAlert();
        record.setTitle(title);
        record.setDetails(details);
        record.setStatus("OPEN");
        record.setRecordDate(LocalDate.now());
        record.setCategory(category);
        record.setPriority(priority);
        record.setDueDate(dueDate);
        return record;
    }

    private StaffMember staffMember(String name, String role, String email, String status) {
        StaffMember record = new StaffMember();
        record.setTitle(name);
        record.setDetails(role);
        record.setStatus(status);
        record.setEmail(email);
        record.setRole(role);
        return record;
    }

    private DonationRecord donation(String donor, String amount, String currency, String purpose, LocalDate date) {
        DonationRecord record = new DonationRecord();
        record.setTitle(donor);
        record.setDetails("Received for " + purpose.toLowerCase() + ".");
        record.setStatus("RECEIVED");
        record.setRecordDate(date);
        record.setAmount(new BigDecimal(amount));
        record.setCurrency(currency);
        record.setPurpose(purpose);
        return record;
    }

    private SponsorRecord sponsor(String name, String email, String area, String amount, String status) {
        SponsorRecord record = new SponsorRecord();
        record.setTitle(name);
        record.setDetails("Community partner supporting children through care.");
        record.setStatus(status);
        record.setEmail(email);
        record.setSupportArea(area);
        record.setMonthlyAmount(new BigDecimal(amount));
        record.setCurrency("RWF");
        return record;
    }
}
