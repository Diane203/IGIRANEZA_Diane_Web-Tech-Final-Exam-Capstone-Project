package com.hopehaven.records;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hopehaven.model.LoginRequest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:hopehaventest;DB_CLOSE_DELAY=-1",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "hopehaven.bootstrap.admin-email=admin@hopehaven.test",
        "hopehaven.bootstrap.admin-password=test-password-123"
})
@AutoConfigureMockMvc
class RecordApiTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private MockHttpSession session;

    @BeforeEach
    void signInAsAdmin() throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new LoginRequest("admin@hopehaven.test", "test-password-123"))))
                .andExpect(status().isOk())
                .andReturn();
        session = (MockHttpSession) result.getRequest().getSession(false);
    }

    @Test
    void healthAndEducationHaveTheirOwnPersistentRecords() throws Exception {
        mockMvc.perform(get("/api/records/health").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].recordType").exists());
        mockMvc.perform(get("/api/records/education").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].attendancePercent").exists());
    }

    @Test
    void publicRegistrationCreatesPendingStaffAndCannotSelectAdminRole() throws Exception {
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName":"New Applicant","email":"applicant@example.test",
                                 "password":"long-test-password","role":"ADMIN"}
                                """))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/auth/staff-accounts").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.email == 'applicant@example.test')].role").value("STAFF"))
                .andExpect(jsonPath("$[?(@.email == 'applicant@example.test')].status").value("PENDING"));
    }

    @Test
    void protectsChildAndCareRecordsFromUnauthenticatedRequests() throws Exception {
        mockMvc.perform(get("/api/children")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/records/health")).andExpect(status().isUnauthorized());
    }

    @Test
    void publicContactSubmissionIsSavedForTheAdminInquiryTable() throws Exception {
        String email = "visitor-" + System.currentTimeMillis() + "@example.test";
        mockMvc.perform(post("/api/contact")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Hope Haven Visitor",
                                "email", email,
                                "topic", "Volunteer interest",
                                "message", "I would like to learn about volunteering."
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("NEW"));

        String inquiries = mockMvc.perform(get("/api/records/inquiries").session(session))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();
        assertTrue(inquiries.contains(email));
    }

    @Test
    void healthRecordsAreSavedRetrievedAndDeletedWithTheirChildRelationship() throws Exception {
        long childId = objectMapper.readTree(mockMvc.perform(get("/api/children").session(session))
                        .andExpect(status().isOk())
                        .andReturn().getResponse().getContentAsString())
                .get(0).get("id").asLong();
        String title = "API round-trip " + System.currentTimeMillis();
        String request = objectMapper.writeValueAsString(Map.of(
                "title", title,
                "status", "CURRENT",
                "childId", childId,
                "recordType", "Clinic visit"
        ));

        String response = mockMvc.perform(post("/api/records/health")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.childId").value(childId))
                .andReturn().getResponse().getContentAsString();
        long recordId = objectMapper.readTree(response).get("id").asLong();

        mockMvc.perform(delete("/api/children/{id}", childId).session(session))
                .andExpect(status().isConflict());

        String updatedTitle = title + " updated";
        mockMvc.perform(put("/api/records/health/{id}", recordId)
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "title", updatedTitle,
                                "status", "COMPLETED",
                                "childId", childId,
                                "recordType", "Clinic visit"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value(updatedTitle));

        String records = mockMvc.perform(get("/api/records/health").session(session))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        assertTrue(records.contains(updatedTitle));

        mockMvc.perform(delete("/api/records/health/{id}", recordId).session(session))
                .andExpect(status().isNoContent());
        String afterDelete = mockMvc.perform(get("/api/records/health").session(session))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        assertFalse(afterDelete.contains(updatedTitle));
    }

    @Test
    void rejectsHealthRecordsForMissingChildren() throws Exception {
        mockMvc.perform(post("/api/records/health")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "title", "Invalid child reference",
                                "status", "CURRENT",
                                "childId", 999999L,
                                "recordType", "Clinic visit"
                        ))))
                .andExpect(status().isBadRequest());
    }

    @Test
    void rejectsFamilyCareReviewBeforePlanDate() throws Exception {
        long childId = objectMapper.readTree(mockMvc.perform(get("/api/children").session(session))
                        .andExpect(status().isOk())
                        .andReturn().getResponse().getContentAsString())
                .get(0).get("id").asLong();

        mockMvc.perform(post("/api/records/family-care")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "title", "Date order validation",
                                "status", "ACTIVE",
                                "childId", childId,
                                "caregiverName", "Aline Mukamana",
                                "placementType", "Kinship care",
                                "recordDate", LocalDate.now().plusDays(20).toString(),
                                "reviewDate", LocalDate.now().plusDays(7).toString()
                        ))))
                .andExpect(status().isBadRequest());
    }

    @Test
    void publicOneTimeDemoSupportIsSavedWithoutCountingAsReceivedFunds() throws Exception {
        String response = mockMvc.perform(post("/api/support/demo")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "donorName", "Demo Supporter",
                                "phoneNumber", "078 123 4567",
                                "amount", 5000,
                                "supportArea", "Education",
                                "frequency", "ONE_TIME",
                                "paymentMethod", "MTN_MOMO"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PRESENTATION_APPROVED"))
                .andExpect(jsonPath("$.charged").value(false))
                .andExpect(jsonPath("$.maskedPhone").value("****4567"))
                .andReturn().getResponse().getContentAsString();
        assertTrue(response.contains("no external payment was processed"));

        String donations = mockMvc.perform(get("/api/records/donations").session(session))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        assertTrue(donations.contains("Demo Supporter"));
        assertTrue(donations.contains("PRESENTATION_APPROVED"));
        assertTrue(donations.contains("****4567"));
        assertTrue(donations.contains("No external payment was processed."));
    }

    @Test
    void publicMonthlyDemoSupportCreatesMarkedSponsorWithoutCollectingCardDetails() throws Exception {
        mockMvc.perform(post("/api/support/demo")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "donorName", "Demo Monthly Supporter",
                                "amount", 12000,
                                "supportArea", "Family support",
                                "frequency", "MONTHLY",
                                "paymentMethod", "BANK_CARD_DEMO"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PRESENTATION_APPROVED"))
                .andExpect(jsonPath("$.charged").value(false));

        String sponsors = mockMvc.perform(get("/api/records/sponsors").session(session))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        assertTrue(sponsors.contains("Demo Monthly Supporter"));
        assertTrue(sponsors.contains("PRESENTATION_APPROVED"));
        assertTrue(sponsors.contains("no recurring payment is scheduled"));
    }

    @Test
    void publicMomoDemoRejectsInvalidRwandaMobileNumber() throws Exception {
        mockMvc.perform(post("/api/support/demo")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "donorName", "Invalid Demo Supporter",
                                "phoneNumber", "12345",
                                "amount", 5000,
                                "supportArea", "Education",
                                "frequency", "ONE_TIME",
                                "paymentMethod", "MTN_MOMO"
                        ))))
                .andExpect(status().isBadRequest());
    }

    @Test
    void sponsorRecordsSupportCreateReadUpdateAndDelete() throws Exception {
        String title = "API sponsor " + System.currentTimeMillis();
        String request = objectMapper.writeValueAsString(Map.of(
                "title", title,
                "status", "ACTIVE",
                "supportArea", "School supplies",
                "currency", "RWF",
                "monthlyAmount", 15000
        ));
        String response = mockMvc.perform(post("/api/records/sponsors")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        long sponsorId = objectMapper.readTree(response).get("id").asLong();

        String sponsors = mockMvc.perform(get("/api/records/sponsors").session(session))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        assertTrue(sponsors.contains(title));

        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put(
                                "/api/records/sponsors/{id}", sponsorId)
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "title", title,
                                "status", "PAUSED",
                                "supportArea", "Learning support",
                                "currency", "RWF",
                                "monthlyAmount", 18000
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.supportArea").value("Learning support"));

        mockMvc.perform(delete("/api/records/sponsors/{id}", sponsorId).session(session))
                .andExpect(status().isNoContent());
        String afterDelete = mockMvc.perform(get("/api/records/sponsors").session(session))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        assertFalse(afterDelete.contains(title));
    }

    @Test
    void dashboardRecordsSupportCreateReadUpdateAndDelete() throws Exception {
        long childId = objectMapper.readTree(mockMvc.perform(get("/api/children").session(session))
                        .andExpect(status().isOk())
                        .andReturn().getResponse().getContentAsString())
                .get(0).get("id").asLong();
        List<RecordFixture> fixtures = List.of(
                new RecordFixture("education", Map.of(
                        "childId", childId, "school", "Kigali Primary", "gradeLevel", "Primary 4",
                        "attendancePercent", 91, "term", "Term 2", "status", "ON_TRACK")),
                new RecordFixture("alerts", Map.of(
                        "category", "Health", "priority", "UPCOMING", "dueDate", "2026-12-20",
                        "status", "OPEN")),
                new RecordFixture("family-care", Map.of(
                        "childId", childId, "caregiverName", "Aline Mukamana",
                        "placementType", "Kinship care", "recordDate", LocalDate.now().plusDays(6).toString(),
                        "reviewDate", LocalDate.now().plusDays(30).toString(), "status", "ACTIVE")),
                new RecordFixture("staff", Map.of(
                        "role", "Care coordinator",
                        "email", "crud-" + System.currentTimeMillis() + "@hopehaven.test",
                        "status", "ACTIVE")),
                new RecordFixture("donations", Map.of(
                        "amount", 25000, "currency", "RWF", "purpose", "School materials",
                        "status", "PLEDGED"))
        );

        for (RecordFixture fixture : fixtures) {
            assertRecordCrud(fixture);
        }
    }

    private void assertRecordCrud(RecordFixture fixture) throws Exception {
        String title = "CRUD " + fixture.endpoint() + " " + System.nanoTime();
        Map<String, Object> values = new LinkedHashMap<>(fixture.fields());
        values.put("title", title);

        String response = mockMvc.perform(post("/api/records/{endpoint}", fixture.endpoint())
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(values)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title").value(title))
                .andReturn().getResponse().getContentAsString();
        long id = objectMapper.readTree(response).get("id").asLong();

        String createdRows = mockMvc.perform(get("/api/records/{endpoint}", fixture.endpoint()).session(session))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        assertTrue(createdRows.contains(title));

        String updatedTitle = title + " updated";
        values.put("title", updatedTitle);
        values.put("status", "UPDATED");
        mockMvc.perform(put("/api/records/{endpoint}/{id}", fixture.endpoint(), id)
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(values)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value(updatedTitle));

        String updatedRows = mockMvc.perform(get("/api/records/{endpoint}", fixture.endpoint()).session(session))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        assertTrue(updatedRows.contains(updatedTitle));

        mockMvc.perform(delete("/api/records/{endpoint}/{id}", fixture.endpoint(), id).session(session))
                .andExpect(status().isNoContent());
        String remainingRows = mockMvc.perform(get("/api/records/{endpoint}", fixture.endpoint()).session(session))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        assertFalse(remainingRows.contains(updatedTitle));
    }

    private record RecordFixture(String endpoint, Map<String, Object> fields) {
    }
}
