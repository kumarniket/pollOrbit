package com.polling.platform.dto;

import lombok.Data;
import java.io.Serializable;
import java.util.Map;

@Data
public class PollAnalyticsResponse implements Serializable {
    private static final long serialVersionUID = 1L;

    private String pollId;
    private Long totalVotes;
    private Map<String, Long> optionVoteCounts;
    private Map<String, Double> optionPercentages;
}
