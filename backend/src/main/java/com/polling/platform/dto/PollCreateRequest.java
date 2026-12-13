package com.polling.platform.dto;

import com.polling.platform.entity.PollCategory;
import lombok.Data;
import jakarta.validation.constraints.NotNull;
import java.time.Instant;
import java.util.List;

@Data
public class PollCreateRequest {
    private String title;
    private String description;
    @NotNull
    private PollCategory category;
    private Instant startTime;
    private Instant endTime;
    private List<String> options;
    private Long countryId;
    private Long stateId;
    private Long districtId;
}
