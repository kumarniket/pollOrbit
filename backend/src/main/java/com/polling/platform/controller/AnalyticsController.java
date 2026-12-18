package com.polling.platform.controller;

import com.polling.platform.dto.PollAnalyticsResponse;
import com.polling.platform.service.AnalyticsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
@Tag(name = "Analytics")
public class AnalyticsController {
    private final AnalyticsService analyticsService;

    @GetMapping("/poll/{pollId}")
    @Operation(summary = "Get poll analytics")
    public PollAnalyticsResponse getPollAnalytics(@PathVariable String pollId) {
        return analyticsService.getPollAnalytics(pollId);
    }
}
