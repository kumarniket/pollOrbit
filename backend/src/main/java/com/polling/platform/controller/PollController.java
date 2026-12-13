package com.polling.platform.controller;

import com.polling.platform.dto.PollCreateRequest;
import com.polling.platform.dto.PollDetailResponse;
import com.polling.platform.dto.UserPollSummary;
import com.polling.platform.entity.Poll;
import com.polling.platform.service.PollService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/polls")
@RequiredArgsConstructor
@Tag(name = "Polls")
public class PollController {
    private final PollService pollService;

    @PostMapping
    @Operation(summary = "Create a poll")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<PollDetailResponse> createPoll(
            @Valid @RequestBody PollCreateRequest request,
            @AuthenticationPrincipal Jwt jwt) {
        String auth0Id = jwt.getSubject();
        return ResponseEntity.ok(pollService.createPoll(request, auth0Id));
    }

    @GetMapping("/public")
    @Operation(summary = "List public polls")
    public ResponseEntity<Page<PollDetailResponse>> getPublicPolls(Pageable pageable) {
        return ResponseEntity.ok(pollService.getPublicPolls(pageable));
    }

    @GetMapping("/{pollId}")
    @Operation(summary = "Get poll details")
    public ResponseEntity<PollDetailResponse> getPollDetails(@PathVariable Long pollId) {
        return ResponseEntity.ok(pollService.getPollDetails(pollId));
    }

    @GetMapping("/my")
    @Operation(summary = "List polls created by the current user")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<List<UserPollSummary>> getMyPolls(@AuthenticationPrincipal Jwt jwt) {
        String auth0Id = jwt.getSubject();
        return ResponseEntity.ok(pollService.getUserPolls(auth0Id));
    }

    @GetMapping("/voted")
    @Operation(summary = "List polls voted on by the current user")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<List<UserPollSummary>> getVotedPolls(@AuthenticationPrincipal Jwt jwt) {
        String auth0Id = jwt.getSubject();
        return ResponseEntity.ok(pollService.getVotedPollSummaries(auth0Id));
    }

    @GetMapping("/voted/page")
    @Operation(summary = "List voted polls with pagination")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<Page<Poll>> getVotedPollsPage(@AuthenticationPrincipal Jwt jwt, Pageable pageable) {
        String auth0Id = jwt.getSubject();
        return ResponseEntity.ok(pollService.getVotedPolls(auth0Id, pageable));
    }
}
