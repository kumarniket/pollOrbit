package com.polling.platform.dto;

import lombok.Data;
import java.util.Map;

@Data
public class PollAnalyticsResponse {
    private Long pollId;
    private Long totalVotes;
    private Map<String, Long> optionVoteCounts;
    private Map<String, Double> optionPercentages;
}
