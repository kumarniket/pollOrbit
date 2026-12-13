package com.polling.platform.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import io.swagger.v3.oas.annotations.media.Schema;

public record CurrentUserProfileRequest(
        @NotBlank @Email @Size(max = 255) String email,
        @NotBlank @Size(max = 100) String username,
        @Schema(description = "The authenticated user's full name, when available.", nullable = true)
        @Size(max = 255) String fullName
) {
}
