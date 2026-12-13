package com.polling.platform.dto;

import lombok.Data;
import java.time.Instant;
import java.util.List;

@Data
public class PollDetailResponse {
    private Long id;
    private String title;
    private String description;
    private Instant startTime;
    private Instant endTime;
    private Instant createdAt;
    private String status;
    private String category;
    private Long totalVotes;
    private List<OptionDto> options;
    private LocationDto country;
    private LocationDto state;
    private LocationDto district;

    @Data
    public static class OptionDto {
        private Long id;
        private String optionText;
    }

    @Data
    public static class LocationDto {
        private Long id;
        private String name;
    }
}
