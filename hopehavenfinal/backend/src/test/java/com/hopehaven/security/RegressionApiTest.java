package com.hopehaven.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hopehaven.model.Child;
import com.hopehaven.model.ChildStatus;
import com.hopehaven.model.Gender;
import com.hopehaven.repository.ChildRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;

import java.net.URI;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:hopehavenregression;DB_CLOSE_DELAY=-1",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "hopehaven.bootstrap.admin-email=admin@hopehaven.test",
        "hopehaven.bootstrap.admin-password=test-password-123"
})
@AutoConfigureMockMvc
class RegressionApiTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private ChildRepository children;

    private MockHttpSession admin;

    @BeforeEach
    void signInAsAdmin() throws Exception {
        admin = signIn("admin@hopehaven.test", "test-password-123");
    }

    @Test
    void staffCannotReachAdminRoutesThroughEncodedPaths() throws Exception {
        String email = "staff-" + System.nanoTime() + "@example.test";
        mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("fullName", "Staff", "email", email, "password", "staff-password-1"))))
                .andExpect(status().isCreated());
        long id = 0;
        for (var account : objectMapper.readTree(mockMvc.perform(get("/api/auth/staff-accounts").session(admin))
                .andReturn().getResponse().getContentAsString())) {
            if (email.equals(account.get("email").asText())) id = account.get("id").asLong();
        }
        mockMvc.perform(put("/api/auth/staff-accounts/{id}/access", id).session(admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("role", "STAFF", "status", "ACTIVE"))))
                .andExpect(status().isOk());

        MockHttpSession staff = signIn(email, "staff-password-1");
        mockMvc.perform(get("/api/records/health").session(staff)).andExpect(status().isOk());
        for (String path : new String[] {"/api/records/donations", "/api/records/%64onations",
                "/api;x=1/records/donations", "/api/auth/%73taff-accounts"}) {
            mockMvc.perform(get(URI.create(path)).session(staff)).andExpect(status().isForbidden());
        }
        mockMvc.perform(put(URI.create("/api/auth/%73taff-accounts/" + id + "/access")).session(staff)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("role", "ADMIN", "status", "ACTIVE"))))
                .andExpect(status().isForbidden());
    }

    @Test
    void savesChildTextUpToTheValidatedLength() throws Exception {
        Map<String, Object> child = new HashMap<>(Map.of("fullName", "Long Notes", "dateOfBirth", "2016-04-12",
                "gender", "GIRL", "status", "ACTIVE"));
        child.put("healthSummary", "x".repeat(500));
        child.put("familyCareNotes", "y".repeat(500));
        mockMvc.perform(post("/api/children").session(admin)
                        .contentType(MediaType.APPLICATION_JSON).content(json(child)))
                .andExpect(status().isCreated());
    }

    @Test
    void childReviewDateMustBeTomorrowOrLater() throws Exception {
        LocalDate today = LocalDate.now();
        for (LocalDate date : new LocalDate[] {today.minusDays(1), today}) {
            mockMvc.perform(post("/api/children").session(admin).contentType(MediaType.APPLICATION_JSON)
                            .content(json(childWithReview(date))))
                    .andExpect(status().isBadRequest())
                    .andExpect(status().reason(containsString("tomorrow or later")));
        }
        long id = objectMapper.readTree(mockMvc.perform(post("/api/children").session(admin)
                                .contentType(MediaType.APPLICATION_JSON).content(json(childWithReview(today.plusDays(1)))))
                        .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString())
                .get("id").asLong();
        mockMvc.perform(put("/api/children/{id}", id).session(admin).contentType(MediaType.APPLICATION_JSON)
                        .content(json(childWithReview(today))))
                .andExpect(status().isBadRequest());
    }

    @Test
    void childStaysEditableAfterItsReviewDateHasPassed() throws Exception {
        LocalDate passed = LocalDate.now().minusDays(1);
        long id = children.save(new Child("Overdue Review", LocalDate.of(2015, 1, 1), Gender.BOY, null, null,
                "Old school", null, passed, ChildStatus.ACTIVE)).getId();
        Map<String, Object> edit = childWithReview(passed);
        edit.put("school", "New school");
        mockMvc.perform(put("/api/children/{id}", id).session(admin).contentType(MediaType.APPLICATION_JSON)
                        .content(json(edit)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.school").value("New school"));
        mockMvc.perform(put("/api/children/{id}", id).session(admin).contentType(MediaType.APPLICATION_JSON)
                        .content(json(childWithReview(passed.minusDays(5)))))
                .andExpect(status().isBadRequest());
        children.deleteById(id);
    }

    @Test
    void familyCareReviewDateMustBeTomorrowOrLater() throws Exception {
        long childId = children.findAll().get(0).getId();
        Map<String, Object> plan = new HashMap<>(Map.of("title", "Plan", "status", "ACTIVE", "childId", childId,
                "caregiverName", "Aline", "placementType", "Kinship care",
                "reviewDate", LocalDate.now().toString()));
        mockMvc.perform(post("/api/records/family-care").session(admin).contentType(MediaType.APPLICATION_JSON)
                        .content(json(plan)))
                .andExpect(status().isBadRequest());
        plan.put("reviewDate", LocalDate.now().plusDays(1).toString());
        mockMvc.perform(post("/api/records/family-care").session(admin).contentType(MediaType.APPLICATION_JSON)
                        .content(json(plan)))
                .andExpect(status().isCreated());
    }

    private Map<String, Object> childWithReview(LocalDate nextReview) {
        return new HashMap<>(Map.of("fullName", "Review Test", "dateOfBirth", "2015-01-01", "gender", "BOY",
                "status", "ACTIVE", "nextReview", nextReview.toString()));
    }

    @Test
    void explainsWhichFieldIsInvalid() throws Exception {
        mockMvc.perform(post("/api/records/donations").session(admin).contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("title", "Donor", "status", "RECEIVED",
                                "currency", "RWF", "purpose", "Books"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString("Amount")));
    }

    @Test
    void rejectsPasswordsLongerThanBcryptSupports() throws Exception {
        mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("fullName", "Name", "email", "long@example.test",
                                "password", "é".repeat(72)))))
                .andExpect(status().isBadRequest());
    }

    @Test
    void rejectsFilesThatOnlyClaimToBeImages() throws Exception {
        MockMultipartFile fake = new MockMultipartFile(
                "file", "photo.png", "image/png", "<script>alert(1)</script>".getBytes());
        mockMvc.perform(multipart("/api/uploads/photo").file(fake).session(admin))
                .andExpect(status().isBadRequest());
    }

    private MockHttpSession signIn(String email, String password) throws Exception {
        return (MockHttpSession) mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("email", email, "password", password))))
                .andExpect(status().isOk())
                .andReturn().getRequest().getSession(false);
    }

    private String json(Object value) throws Exception {
        return objectMapper.writeValueAsString(value);
    }
}
