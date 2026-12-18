package com.polling.platform.controller;

import com.polling.platform.dto.VoteRequest;
import com.polling.platform.service.VotingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

@Controller
@RequiredArgsConstructor
@Tag(name = "Voting")
public class VoteController {
    private final VotingService votingService;
    private final SimpMessagingTemplate messagingTemplate;

    @PostMapping("/api/vote")
    @ResponseBody
    @Operation(summary = "Cast a vote")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<Void> castVote(@RequestBody VoteRequest request, @AuthenticationPrincipal Jwt jwt) {
        votingService.castVote(request.getPollId(), request.getOptionId(), jwt.getSubject());
        messagingTemplate.convertAndSend("/topic/poll/" + request.getPollId(), "UPDATE");
        return ResponseEntity.ok().build();
    }

    @MessageMapping("/poll/{pollId}/vote")
    public void handleWebSocketVote(@DestinationVariable String pollId, Long optionId, String auth0Id) {
        votingService.castVote(pollId, optionId, auth0Id);
        messagingTemplate.convertAndSend("/topic/poll/" + pollId, "UPDATE");
    }
}
