package com.polling.platform.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.polling.platform.dto.PollCreateRequest;
import com.polling.platform.dto.PollDetailResponse;
import com.polling.platform.entity.Poll;
import com.polling.platform.entity.PollCategory;
import com.polling.platform.entity.PollOption;
import com.polling.platform.entity.User;
import com.polling.platform.repository.CountryRepository;
import com.polling.platform.repository.DistrictRepository;
import com.polling.platform.repository.PollRepository;
import com.polling.platform.repository.PollVoteCount;
import com.polling.platform.repository.StateRepository;
import com.polling.platform.repository.UserRepository;
import com.polling.platform.repository.VoteRepository;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class PollServiceTest {
    @Test
    void createsPollAndReturnsSafeResponseDto() throws Exception {
        User creator = new User();
        creator.setId(4L);
        creator.setAuth0Id("auth0|private");
        creator.setEmail("private@example.com");
        creator.setUsername("Private User");
        creator.setFullName("Private User");

        UserRepository userRepository = mock(UserRepository.class);
        when(userRepository.findByAuth0Id(creator.getAuth0Id())).thenReturn(Optional.of(creator));

        PollRepository pollRepository = mock(PollRepository.class);
        when(pollRepository.save(any(Poll.class))).thenAnswer(invocation -> {
            Poll savedPoll = invocation.getArgument(0);
            savedPoll.setId(7L);
            savedPoll.getOptions().get(0).setId(3L);
            savedPoll.getOptions().get(1).setId(4L);
            return savedPoll;
        });

        PollService service = new PollService(
                pollRepository,
                userRepository,
                mock(CountryRepository.class),
                mock(StateRepository.class),
                mock(DistrictRepository.class),
                mock(VoteRepository.class));
        PollCreateRequest request = new PollCreateRequest();
        request.setTitle("Example poll");
        request.setDescription("Example description");
        request.setCategory(PollCategory.TECHNOLOGY);
        request.setStartTime(Instant.parse("2026-01-01T00:00:00Z"));
        request.setEndTime(Instant.parse("2026-01-02T00:00:00Z"));
        request.setOptions(List.of("Yes", "No"));

        PollDetailResponse response = service.createPoll(request, creator.getAuth0Id());
        String json = new ObjectMapper().findAndRegisterModules().writeValueAsString(response);

        assertEquals(7L, response.getId());
        assertTrue(response.getPollId().matches("PO-[A-Za-z0-9_-]{32}"));
        assertEquals("Example poll", response.getTitle());
        assertEquals("Technology", response.getCategory());
        assertEquals(0L, response.getTotalVotes());
        assertEquals("Private User", response.getCreator().getName());
        assertNull(response.getCreator().getEmail());
        assertEquals(List.of("Yes", "No"),
                response.getOptions().stream().map(PollDetailResponse.OptionDto::getOptionText).toList());
        assertFalse(json.contains("auth0|private"));
        assertFalse(json.contains("private@example.com"));
    }

    @Test
    void publicPollsAreMappedToSafeDtos() throws Exception {
        Poll poll = new Poll();
        poll.setId(7L);
        poll.setPollId("poll-7");
        poll.setTitle("Example poll");
        poll.setDescription("Example description");
        poll.setStartTime(Instant.parse("2026-01-01T00:00:00Z"));
        poll.setEndTime(Instant.parse("2026-01-02T00:00:00Z"));
        poll.setCreatedAt(Instant.parse("2025-12-31T00:00:00Z"));
        poll.setStatus(Poll.PollStatus.LIVE);
        poll.setCategory(PollCategory.BUSINESS);

        PollOption option = new PollOption();
        option.setId(3L);
        option.setOptionText("Yes");
        poll.setOptions(List.of(option));

        User creator = new User();
        creator.setAuth0Id("auth0|private");
        creator.setEmail("private@example.com");
        creator.setUsername("Private User");
        creator.setFullName("Private User");
        poll.setCreator(creator);

        PollRepository pollRepository = mock(PollRepository.class);
        VoteRepository voteRepository = mock(VoteRepository.class);
        PollVoteCount pollVoteCount = mock(PollVoteCount.class);
        when(pollVoteCount.getPollId()).thenReturn("poll-7");
        when(pollVoteCount.getTotalVotes()).thenReturn(5L);
        when(voteRepository.countByPollIds(List.of("poll-7", "poll-8"))).thenReturn(List.of(pollVoteCount));
        Poll upcomingPoll = new Poll();
        upcomingPoll.setId(8L);
        upcomingPoll.setPollId("poll-8");
        upcomingPoll.setTitle("Upcoming poll");
        upcomingPoll.setStartTime(Instant.parse("2026-01-03T00:00:00Z"));
        upcomingPoll.setEndTime(Instant.parse("2026-01-04T00:00:00Z"));
        upcomingPoll.setStatus(Poll.PollStatus.UPCOMING);
        upcomingPoll.setOptions(List.of());

        when(pollRepository.findByStatusIn(
                List.of(Poll.PollStatus.LIVE, Poll.PollStatus.UPCOMING, Poll.PollStatus.ENDED),
                Pageable.unpaged()))
                .thenReturn(new PageImpl<>(List.of(poll, upcomingPoll)));

        PollService service = new PollService(
                pollRepository,
                mock(UserRepository.class),
                mock(CountryRepository.class),
                mock(StateRepository.class),
                mock(DistrictRepository.class),
                voteRepository);

        var publicPolls = service.getPublicPolls(Pageable.unpaged());
        String response = new ObjectMapper().findAndRegisterModules().writeValueAsString(
                publicPolls.getContent().get(0));

        assertEquals(2, publicPolls.getTotalElements());
        assertTrue(response.contains("Example poll"));
        assertTrue(response.contains("\"category\":\"Business\""));
        assertTrue(response.contains("\"totalVotes\":5"));
        assertEquals(5L, publicPolls.getContent().get(0).getTotalVotes());
        assertEquals("Private User", publicPolls.getContent().get(0).getCreator().getName());
        assertNull(publicPolls.getContent().get(0).getCreator().getEmail());
        assertTrue(response.contains("Yes"));
        assertEquals(Instant.parse("2025-12-31T00:00:00Z"),
                publicPolls.getContent().get(0).getCreatedAt());
        assertFalse(response.contains("auth0|private"));
        assertFalse(response.contains("private@example.com"));
        assertEquals("UPCOMING", publicPolls.getContent().get(1).getStatus());
        verify(pollRepository).findByStatusIn(
                List.of(Poll.PollStatus.LIVE, Poll.PollStatus.UPCOMING, Poll.PollStatus.ENDED),
                Pageable.unpaged());
        verify(voteRepository).countByPollIds(List.of("poll-7", "poll-8"));
    }

    @Test
    void pollDetailsIncludeCreatorContactEmail() {
        User creator = new User();
        creator.setEmail("creator@example.com");
        creator.setUsername("Creator");
        creator.setFullName("Poll Creator");

        Poll poll = new Poll();
        poll.setId(12L);
        poll.setPollId("poll-12");
        poll.setTitle("Example poll");
        poll.setStartTime(Instant.parse("2026-01-01T00:00:00Z"));
        poll.setEndTime(Instant.parse("2026-01-02T00:00:00Z"));
        poll.setStatus(Poll.PollStatus.LIVE);
        poll.setCreator(creator);
        poll.setOptions(List.of());

        PollRepository pollRepository = mock(PollRepository.class);
        when(pollRepository.findByPollId("poll-12")).thenReturn(Optional.of(poll));
        VoteRepository voteRepository = mock(VoteRepository.class);
        when(voteRepository.countByPollId("poll-12")).thenReturn(3L);

        PollService service = new PollService(
                pollRepository,
                mock(UserRepository.class),
                mock(CountryRepository.class),
                mock(StateRepository.class),
                mock(DistrictRepository.class),
                voteRepository);

        PollDetailResponse response = service.getPollDetails("poll-12");

        assertEquals("Poll Creator", response.getCreator().getName());
        assertEquals("creator@example.com", response.getCreator().getEmail());
    }
}
