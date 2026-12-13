package com.polling.platform.service;

import com.polling.platform.dto.CurrentUserProfileRequest;
import com.polling.platform.entity.User;
import com.polling.platform.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class UserServiceTest {
    @Test
    void createsUserForNewAuth0Subject() {
        UserRepository userRepository = mock(UserRepository.class);
        when(userRepository.findByAuth0Id("auth0|new-user")).thenReturn(Optional.empty());
        when(userRepository.findByEmail("niket@example.com")).thenReturn(Optional.empty());
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        UserService userService = new UserService(userRepository);
        userService.syncCurrentUser(
                "auth0|new-user",
                new CurrentUserProfileRequest(" Niket@Example.com ", "Niket Kumar", "Niket Kumar")
        );

        ArgumentCaptor<User> savedUser = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(savedUser.capture());
        assertEquals("auth0|new-user", savedUser.getValue().getAuth0Id());
        assertEquals("niket@example.com", savedUser.getValue().getEmail());
        assertEquals("Niket Kumar", savedUser.getValue().getUsername());
        assertEquals("Niket Kumar", savedUser.getValue().getFullName());
    }

    @Test
    void rejectsEmailAlreadyLinkedToAnotherAuth0Subject() {
        UserRepository userRepository = mock(UserRepository.class);
        User existingUser = new User();
        existingUser.setAuth0Id("auth0|existing-user");
        existingUser.setEmail("niket@example.com");
        when(userRepository.findByAuth0Id("auth0|new-user")).thenReturn(Optional.empty());
        when(userRepository.findByEmail("niket@example.com")).thenReturn(Optional.of(existingUser));

        UserService userService = new UserService(userRepository);
        assertThrows(ResponseStatusException.class, () -> userService.syncCurrentUser(
                "auth0|new-user",
                new CurrentUserProfileRequest("niket@example.com", "Niket Kumar", "Niket Kumar")
        ));

        verify(userRepository, never()).save(any(User.class));
    }
}
