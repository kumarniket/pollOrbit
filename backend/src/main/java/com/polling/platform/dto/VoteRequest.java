package com.polling.platform.dto;

import lombok.Data;

@Data
public class VoteRequest {
    private String pollId;
    private Long optionId;
}
