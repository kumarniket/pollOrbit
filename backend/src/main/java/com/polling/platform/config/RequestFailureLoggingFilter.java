package com.polling.platform.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
public class RequestFailureLoggingFilter extends OncePerRequestFilter {
    private static final Logger logger = LoggerFactory.getLogger(RequestFailureLoggingFilter.class);

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {
        try {
            filterChain.doFilter(request, response);
        } catch (IOException | ServletException | RuntimeException exception) {
            logger.error("Request processing failed method={} path={}",
                    request.getMethod(), request.getRequestURI(), exception);
            throw exception;
        }

        if (response.getStatus() >= HttpServletResponse.SC_INTERNAL_SERVER_ERROR) {
            logger.error("Request returned server error status={} method={} path={}",
                    response.getStatus(), request.getMethod(), request.getRequestURI());
        }
    }
}
