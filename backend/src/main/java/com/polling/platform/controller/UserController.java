package com.polling.platform.controller;

import com.polling.platform.dto.CurrentUserProfileRequest;
import com.polling.platform.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@Tag(name = "Users")
public class UserController {
    private final UserService userService;

    @PutMapping("/me")
    @Operation(summary = "Create or update the current user's profile")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<Void> syncCurrentUser(
            @Valid @RequestBody CurrentUserProfileRequest profile,
            @AuthenticationPrincipal Jwt jwt) {
        userService.syncCurrentUser(jwt.getSubject(), profile);
        return ResponseEntity.noContent().build();
    }
}
