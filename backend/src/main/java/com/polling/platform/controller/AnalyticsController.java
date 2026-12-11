package com.polling.platform.controller;

import com.polling.platform.dto.PollAnalyticsResponse;
import com.polling.platform.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
public class AnalyticsController {
    private final AnalyticsService analyticsService;

    @GetMapping("/poll/{pollId}")
    public PollAnalyticsResponse getPollAnalytics(@PathVariable Long pollId) {
        return analyticsService.getPollAnalytics(pollId);
    }
}
