package com.polling.platform.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.polling.platform.entity.Poll;
import com.polling.platform.entity.PollOption;
import com.polling.platform.entity.User;
import com.polling.platform.repository.CountryRepository;
import com.polling.platform.repository.DistrictRepository;
import com.polling.platform.repository.PollRepository;
import com.polling.platform.repository.StateRepository;
import com.polling.platform.repository.UserRepository;
import com.polling.platform.repository.VoteRepository;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;

import java.time.Instant;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class PollServiceTest {
    @Test
    void publicPollsAreMappedToSafeDtos() throws Exception {
        Poll poll = new Poll();
        poll.setId(7L);
        poll.setTitle("Example poll");
        poll.setDescription("Example description");
        poll.setStartTime(Instant.parse("2026-01-01T00:00:00Z"));
        poll.setEndTime(Instant.parse("2026-01-02T00:00:00Z"));
        poll.setStatus(Poll.PollStatus.LIVE);

        PollOption option = new PollOption();
        option.setId(3L);
        option.setOptionText("Yes");
        poll.setOptions(List.of(option));

        User creator = new User();
        creator.setAuth0Id("auth0|private");
        creator.setEmail("private@example.com");
        poll.setCreator(creator);

        PollRepository pollRepository = mock(PollRepository.class);
        when(pollRepository.findByStatus(Poll.PollStatus.LIVE, Pageable.unpaged()))
                .thenReturn(new PageImpl<>(List.of(poll)));

        PollService service = new PollService(
                pollRepository,
                mock(UserRepository.class),
                mock(CountryRepository.class),
                mock(StateRepository.class),
                mock(DistrictRepository.class),
                mock(VoteRepository.class));

        String response = new ObjectMapper().findAndRegisterModules().writeValueAsString(
                service.getPublicPolls(Pageable.unpaged()).getContent().get(0));

        assertTrue(response.contains("Example poll"));
        assertTrue(response.contains("Yes"));
        assertFalse(response.contains("auth0|private"));
        assertFalse(response.contains("private@example.com"));
    }
}
