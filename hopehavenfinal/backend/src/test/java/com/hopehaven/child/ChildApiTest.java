package com.hopehaven.child;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hopehaven.model.ChildRequest;
import com.hopehaven.model.ChildStatus;
import com.hopehaven.model.Gender;
import com.hopehaven.model.LoginRequest;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;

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
class ChildApiTest {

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
    void childProfileSupportsCreateReadUpdateAndDelete() throws Exception {
        ChildRequest request = new ChildRequest(
                "Test Profile", LocalDate.of(2016, 4, 12), Gender.GIRL,
                null, "Well", "Kigali Primary", "Primary 3",
                LocalDate.now().plusDays(12), ChildStatus.ACTIVE, null, null, null
        );

        String response = mockMvc.perform(post("/api/children")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.fullName").value("Test Profile"))
                .andExpect(jsonPath("$.createdAt").isNotEmpty())
                .andReturn().getResponse().getContentAsString();

        long id = objectMapper.readTree(response).get("id").asLong();

        mockMvc.perform(get("/api/children").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(6)))
                .andExpect(jsonPath("$[0].fullName").value("Test Profile"));

        ChildRequest updated = new ChildRequest(
                "Updated Profile", request.dateOfBirth(), request.gender(),
                null, "Follow-up completed", request.school(), request.educationLevel(),
                request.nextReview(), ChildStatus.ACTIVE, null, null, null
        );
        mockMvc.perform(put("/api/children/{id}", id)
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updated)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Updated Profile"));

        mockMvc.perform(delete("/api/children/{id}", id).session(session))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/children/{id}", id).session(session))
                .andExpect(status().isNotFound());
    }

    @Test
    void rejectsBlankNamesAndBirthDatesThatAreNotInThePast() throws Exception {
        ChildRequest invalid = new ChildRequest(
                "  ", LocalDate.of(2017, 5, 6), Gender.BOY, null, null,
                null, null, null, ChildStatus.ACTIVE, null, null, null
        );

        mockMvc.perform(post("/api/children")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalid)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void rejectsBirthDatesThatAreTodayOrInTheFuture() throws Exception {
        for (LocalDate date : new LocalDate[] { LocalDate.now(), LocalDate.now().plusDays(1) }) {
            ChildRequest invalid = new ChildRequest(
                    "Valid Test Name", date, Gender.BOY, null, null,
                    null, null, null, ChildStatus.ACTIVE, null, null, null
            );
            mockMvc.perform(post("/api/children")
                            .session(session)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(invalid)))
                    .andExpect(status().isBadRequest());
        }
    }
}
