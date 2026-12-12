package com.polling.platform.controller;

import com.polling.platform.entity.Country;
import com.polling.platform.entity.District;
import com.polling.platform.entity.State;
import com.polling.platform.service.LocationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/locations")
@RequiredArgsConstructor
@Tag(name = "Locations")
public class LocationController {
    private final LocationService locationService;

    @GetMapping("/countries")
    @Operation(summary = "List countries")
    public List<Country> getCountries() {
        return locationService.getAllCountries();
    }

    @GetMapping("/countries/{countryId}/states")
    @Operation(summary = "List states and union territories in a country")
    public List<State> getStates(@PathVariable Long countryId) {
        return locationService.getStatesByCountry(countryId);
    }

    @GetMapping("/states/{stateId}/districts")
    @Operation(summary = "List districts in a state or union territory")
    public List<District> getDistricts(@PathVariable Long stateId) {
        return locationService.getDistrictsByState(stateId);
    }
}
