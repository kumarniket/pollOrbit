package com.polling.platform.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.servers.Server;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import org.springframework.context.annotation.Configuration;

@Configuration
@OpenAPIDefinition(
        info = @Info(
                title = "PollOrbit API",
                version = "1.0",
                description = "HTTP API for PollOrbit polls, voting, locations, analytics, and administration."
        ),
        servers = @Server(url = "/", description = "Current API server")
)
@SecurityScheme(
        name = "bearerAuth",
        type = SecuritySchemeType.HTTP,
        scheme = "bearer",
        bearerFormat = "JWT",
        description = "Paste an Auth0 access token for the PollOrbit API without the 'Bearer ' prefix."
)
public class OpenApiConfig {
}
