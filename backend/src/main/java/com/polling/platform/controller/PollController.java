package com.polling.platform.controller;

import com.polling.platform.dto.PollCreateRequest;
import com.polling.platform.dto.PollDetailResponse;
import com.polling.platform.dto.UserPollSummary;
import com.polling.platform.entity.Poll;
import com.polling.platform.service.PollService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/polls")
@RequiredArgsConstructor
public class PollController {
    private final PollService pollService;

    @PostMapping
    public ResponseEntity<Poll> createPoll(@RequestBody PollCreateRequest request, @AuthenticationPrincipal Jwt jwt) {
        String auth0Id = jwt.getSubject();
        return ResponseEntity.ok(pollService.createPoll(request, auth0Id));
    }

    @GetMapping("/public")
    public ResponseEntity<Page<PollDetailResponse>> getPublicPolls(Pageable pageable) {
        return ResponseEntity.ok(pollService.getPublicPolls(pageable));
    }

    @GetMapping("/{pollId}")
    public ResponseEntity<PollDetailResponse> getPollDetails(@PathVariable Long pollId) {
        return ResponseEntity.ok(pollService.getPollDetails(pollId));
    }

    @GetMapping("/my")
    public ResponseEntity<List<UserPollSummary>> getMyPolls(@AuthenticationPrincipal Jwt jwt) {
        String auth0Id = jwt.getSubject();
        return ResponseEntity.ok(pollService.getUserPolls(auth0Id));
    }

    @GetMapping("/voted")
    public ResponseEntity<List<UserPollSummary>> getVotedPolls(@AuthenticationPrincipal Jwt jwt) {
        String auth0Id = jwt.getSubject();
        return ResponseEntity.ok(pollService.getVotedPollSummaries(auth0Id));
    }

    @GetMapping("/voted/page")
    public ResponseEntity<Page<Poll>> getVotedPollsPage(@AuthenticationPrincipal Jwt jwt, Pageable pageable) {
        String auth0Id = jwt.getSubject();
        return ResponseEntity.ok(pollService.getVotedPolls(auth0Id, pageable));
    }
}
