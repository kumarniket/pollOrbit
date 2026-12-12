package com.polling.platform.config;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
        "AUTH0_DOMAIN=dev-test.us.auth0.com",
        "AUTH0_AUDIENCE=https://pollorbit-api"
})
@AutoConfigureMockMvc
@ActiveProfiles("test")
class OpenApiDocumentationTest {
    private static final String[][] DOCUMENTED_OPERATIONS = {
            {"/api/polls", "post"},
            {"/api/polls/public", "get"},
            {"/api/polls/{pollId}", "get"},
            {"/api/polls/my", "get"},
            {"/api/polls/voted", "get"},
            {"/api/polls/voted/page", "get"},
            {"/api/vote", "post"},
            {"/api/users/me", "put"},
            {"/api/locations/countries", "get"},
            {"/api/locations/countries/{countryId}/states", "get"},
            {"/api/locations/states/{stateId}/districts", "get"},
            {"/api/analytics/poll/{pollId}", "get"},
            {"/api/admin/stats", "get"},
            {"/api/admin/users", "get"},
            {"/api/admin/users/{userId}/suspend", "post"},
            {"/api/admin/polls", "get"},
            {"/api/admin/polls/{pollId}", "delete"},
            {"/api/admin/users/{userId}/polls", "get"}
    };

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void servesOpenApiDocumentWithoutAuthentication() throws Exception {
        String response = mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();
        JsonNode spec = objectMapper.readTree(response);

        assertEquals("PollOrbit API", spec.path("info").path("title").asText());
        JsonNode paths = spec.path("paths");
        for (String[] operation : DOCUMENTED_OPERATIONS) {
            assertTrue(paths.path(operation[0]).has(operation[1]),
                    operation[1].toUpperCase() + " " + operation[0] + " should be documented");
        }
        assertEquals("bearer", spec.path("components")
                .path("securitySchemes").path("bearerAuth").path("scheme").asText());
        assertTrue(spec.path("paths").path("/api/polls").path("post").path("security").isArray());
    }

    @Test
    void servesSwaggerUiWithoutAuthentication() throws Exception {
        mockMvc.perform(get("/swagger-ui/index.html"))
                .andExpect(status().isOk());
    }
}
