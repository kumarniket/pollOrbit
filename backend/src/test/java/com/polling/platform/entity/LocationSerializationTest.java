package com.polling.platform.entity;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class LocationSerializationTest {
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Test
    void serializesLocationNamesWithoutFollowingBidirectionalRelationships() throws Exception {
        Country country = new Country();
        country.setId(1L);
        country.setName("India");
        country.setCode("IN");

        State state = new State();
        state.setId(2L);
        state.setName("Maharashtra");
        state.setCountry(country);

        District district = new District();
        district.setId(3L);
        district.setName("Pune");
        district.setState(state);

        country.setStates(List.of(state));
        state.setDistricts(List.of(district));

        JsonNode countryJson = objectMapper.readTree(objectMapper.writeValueAsString(country));
        JsonNode stateJson = objectMapper.readTree(objectMapper.writeValueAsString(state));
        JsonNode districtJson = objectMapper.readTree(objectMapper.writeValueAsString(district));

        assertTrue(countryJson.has("name"));
        assertFalse(countryJson.has("states"));
        assertTrue(stateJson.has("name"));
        assertFalse(stateJson.has("country"));
        assertFalse(stateJson.has("districts"));
        assertTrue(districtJson.has("name"));
        assertFalse(districtJson.has("state"));
    }
}
