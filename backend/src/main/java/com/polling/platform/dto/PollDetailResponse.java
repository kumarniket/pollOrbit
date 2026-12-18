package com.polling.platform.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import java.time.Instant;
import java.util.List;

@Data
public class PollDetailResponse {
    private Long id;
    private String pollId;
    private String title;
    private String description;
    private Instant startTime;
    private Instant endTime;
    private Instant createdAt;
    private String status;
    private String category;
    private Long totalVotes;
    @Schema(description = "Poll creator; the email is populated only for individual poll details.", nullable = true)
    private CreatorDto creator;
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

    @Data
    public static class CreatorDto {
        @Schema(description = "The creator's full name.")
        private String name;

        @Schema(description = "Contact email for the creator.", format = "email", nullable = true)
        private String email;
    }
}
