package com.polling.platform.service;

import com.polling.platform.dto.CurrentUserProfileRequest;
import com.polling.platform.entity.User;
import com.polling.platform.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.Locale;

@Service
@RequiredArgsConstructor
public class UserService {
    private final UserRepository userRepository;

    @Transactional
    public void syncCurrentUser(String auth0Id, CurrentUserProfileRequest profile) {
        String email = profile.email().trim().toLowerCase(Locale.ROOT);
        String username = profile.username().trim();
        String fullName = profile.fullName() == null || profile.fullName().isBlank()
                ? username
                : profile.fullName().trim();
        User user = userRepository.findByAuth0Id(auth0Id).orElse(null);

        userRepository.findByEmail(email)
                .filter(emailOwner -> !auth0Id.equals(emailOwner.getAuth0Id()))
                .ifPresent(emailOwner -> {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT,
                            "Email is already associated with another account"
                    );
                });

        if (user == null) {
            user = new User();
            user.setAuth0Id(auth0Id);
        }
        user.setEmail(email);
        user.setUsername(username);
        user.setFullName(fullName);
        userRepository.save(user);
    }
}
