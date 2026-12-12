package com.polling.platform.controller;

import com.polling.platform.dto.AdminDashboardStats;
import com.polling.platform.dto.UserPollSummary;
import com.polling.platform.entity.Poll;
import com.polling.platform.entity.User;
import com.polling.platform.service.AdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin")
@SecurityRequirement(name = "bearerAuth")
public class AdminController {
    private final AdminService adminService;

    @GetMapping("/stats")
    @Operation(summary = "Get admin dashboard statistics")
    public ResponseEntity<AdminDashboardStats> getStats() {
        return ResponseEntity.ok(adminService.getDashboardStats());
    }

    @GetMapping("/users")
    @Operation(summary = "List users")
    public ResponseEntity<Page<User>> getUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(adminService.getAllUsers(pageable));
    }

    @PostMapping("/users/{userId}/suspend")
    @Operation(summary = "Suspend a user")
    public ResponseEntity<Void> suspendUser(@PathVariable Long userId) {
        adminService.suspendUser(userId);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/polls")
    @Operation(summary = "List polls")
    public ResponseEntity<Page<Poll>> getPolls(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(adminService.getAllPolls(pageable));
    }

    @DeleteMapping("/polls/{pollId}")
    @Operation(summary = "Delete a poll")
    public ResponseEntity<Void> deletePoll(@PathVariable Long pollId) {
        adminService.deletePoll(pollId);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/users/{userId}/polls")
    @Operation(summary = "List polls created by a user")
    public ResponseEntity<List<UserPollSummary>> getUserPolls(@PathVariable Long userId) {
        return ResponseEntity.ok(adminService.getPollsByUser(userId));
    }
}
