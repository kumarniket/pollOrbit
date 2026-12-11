package com.polling.platform.dto;

import lombok.Data;

@Data
public class VoteRequest {
    private Long pollId;
    private Long optionId;
}
