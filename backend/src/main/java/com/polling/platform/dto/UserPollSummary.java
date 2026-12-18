package com.polling.platform.dto;

import lombok.Data;
import java.time.Instant;

@Data
public class UserPollSummary {
    private Long id;
    private String pollId;
    private String title;
    private String status;
    private Instant startTime;
    private Instant endTime;
    private Long totalVotes;
}
