package com.polling.platform.controller;

import com.polling.platform.entity.Country;
import com.polling.platform.entity.District;
import com.polling.platform.entity.State;
import com.polling.platform.service.LocationService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/locations")
@RequiredArgsConstructor
public class LocationController {
    private final LocationService locationService;

    @GetMapping("/countries")
    public List<Country> getCountries() {
        return locationService.getAllCountries();
    }

    @GetMapping("/countries/{countryId}/states")
    public List<State> getStates(@PathVariable Long countryId) {
        return locationService.getStatesByCountry(countryId);
    }

    @GetMapping("/states/{stateId}/districts")
    public List<District> getDistricts(@PathVariable Long stateId) {
        return locationService.getDistrictsByState(stateId);
    }
}
