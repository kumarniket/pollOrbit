package com.polling.platform.dto;

import lombok.Data;
import java.time.Instant;
import java.util.List;

@Data
public class PollCreateRequest {
    private String title;
    private String description;
    private Instant startTime;
    private Instant endTime;
    private List<String> options;
    private Long countryId;
    private Long stateId;
    private Long districtId;
}
