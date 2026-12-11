package com.polling.platform.service;

import com.polling.platform.entity.Country;
import com.polling.platform.entity.District;
import com.polling.platform.entity.State;
import com.polling.platform.repository.CountryRepository;
import com.polling.platform.repository.DistrictRepository;
import com.polling.platform.repository.StateRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class LocationService {
    private final CountryRepository countryRepository;
    private final StateRepository stateRepository;
    private final DistrictRepository districtRepository;

    public List<Country> getAllCountries() {
        return countryRepository.findAll();
    }

    public List<State> getStatesByCountry(Long countryId) {
        return stateRepository.findByCountryId(countryId);
    }

    public List<District> getDistrictsByState(Long stateId) {
        return districtRepository.findByStateId(stateId);
    }
}
