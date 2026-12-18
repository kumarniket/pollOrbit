package com.polling.platform.service;

import com.polling.platform.dto.PollCreateRequest;
import com.polling.platform.dto.PollDetailResponse;
import com.polling.platform.dto.UserPollSummary;
import com.polling.platform.entity.Country;
import com.polling.platform.entity.Poll;
import com.polling.platform.entity.PollOption;
import com.polling.platform.entity.State;
import com.polling.platform.entity.User;
import com.polling.platform.repository.CountryRepository;
import com.polling.platform.entity.District;
import com.polling.platform.repository.DistrictRepository;
import com.polling.platform.repository.PollRepository;
import com.polling.platform.repository.PollVoteCount;
import com.polling.platform.repository.StateRepository;
import com.polling.platform.repository.UserRepository;
import com.polling.platform.repository.VoteRepository;
import com.polling.platform.entity.Vote;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PollService {
    private final PollRepository pollRepository;
    private final UserRepository userRepository;
    private final CountryRepository countryRepository;
    private final StateRepository stateRepository;
    private final DistrictRepository districtRepository;
    private final VoteRepository voteRepository;

    @Transactional
    public PollDetailResponse createPoll(PollCreateRequest request, String auth0Id) {
        User creator = userRepository.findByAuth0Id(auth0Id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Poll poll = new Poll();
        poll.setCreator(creator);
        poll.setTitle(request.getTitle());
        poll.setDescription(request.getDescription());
        poll.setCategory(request.getCategory());
        poll.setStartTime(request.getStartTime());
        poll.setEndTime(request.getEndTime());
        poll.setStatus(Poll.PollStatus.UPCOMING);

        poll.setPollId(generateReadablePollId());

        if (request.getCountryId() != null) {
            Country country = countryRepository.findById(request.getCountryId()).orElse(null);
            poll.setCountry(country);
        }
        if (request.getStateId() != null) {
            State state = stateRepository.findById(request.getStateId()).orElse(null);
            poll.setState(state);
        }
        if (request.getDistrictId() != null) {
            District district = districtRepository.findById(request.getDistrictId()).orElse(null);
            poll.setDistrict(district);
        }

        var options = request.getOptions().stream().map(optText -> {
            PollOption option = new PollOption();
            option.setOptionText(optText);
            option.setPoll(poll);
            return option;
        }).collect(Collectors.toList());

        poll.setOptions(options);
        return toPollDetailResponse(pollRepository.save(poll), 0, false);
    }

    @Transactional(readOnly = true)
    public PollDetailResponse getPollDetails(String pollId) {
        Poll poll = pollRepository.findByPollId(pollId)
                .or(() -> parseNumericId(pollId).flatMap(pollRepository::findById))
                .orElseThrow(() -> new RuntimeException("Poll not found with pollId: " + pollId));

        long totalVotes = poll.getPollId() != null && poll.getPollId().equals(pollId)
                ? voteRepository.countByPollId(pollId)
                : voteRepository.countByPollInternalId(poll.getId());
        return toPollDetailResponse(poll, totalVotes, true);
    }

    private java.util.Optional<Long> parseNumericId(String pollId) {
        try {
            return java.util.Optional.of(Long.parseLong(pollId));
        } catch (NumberFormatException ignored) {
            return java.util.Optional.empty();
        }
    }

    private String generateReadablePollId() {
        for (int attempt = 0; attempt < 10; attempt++) {
            Instant now = Instant.now();
            String dateTime = DateTimeFormatter.ofPattern("yyyyMMdd_HHmmss")
                    .withZone(ZoneOffset.UTC)
                    .format(now);
            String uniqueSuffix = UUID.randomUUID().toString()
                    .replace("-", "")
                    .substring(0, 8)
                    .toUpperCase();
            String candidate = "PO-" + dateTime + "-" + uniqueSuffix;
            if (pollRepository.findByPollId(candidate).isEmpty()) {
                return candidate;
            }
        }
        throw new IllegalStateException("Unable to generate a unique poll ID");
    }

    private PollDetailResponse toPollDetailResponse(Poll poll, long totalVotes, boolean includeCreatorEmail) {
        PollDetailResponse response = new PollDetailResponse();
        response.setId(poll.getId());
        response.setPollId(poll.getPollId());
        response.setTitle(poll.getTitle());
        response.setDescription(poll.getDescription());
        response.setStartTime(poll.getStartTime());
        response.setEndTime(poll.getEndTime());
        response.setCreatedAt(poll.getCreatedAt());
        response.setStatus(poll.getStatus().name());
        response.setCategory(poll.getCategory() == null ? null : poll.getCategory().getDisplayName());
        response.setTotalVotes(totalVotes);

        if (poll.getCreator() != null) {
            PollDetailResponse.CreatorDto creator = new PollDetailResponse.CreatorDto();
            String fullName = poll.getCreator().getFullName();
            creator.setName(fullName == null || fullName.isBlank() ? poll.getCreator().getUsername() : fullName);
            if (includeCreatorEmail) {
                creator.setEmail(poll.getCreator().getEmail());
            }
            response.setCreator(creator);
        }

        response.setOptions(poll.getOptions().stream().map(opt -> {
            PollDetailResponse.OptionDto dto = new PollDetailResponse.OptionDto();
            dto.setId(opt.getId());
            dto.setOptionText(opt.getOptionText());
            return dto;
        }).collect(Collectors.toList()));

        if (poll.getCountry() != null) {
            PollDetailResponse.LocationDto countryDto = new PollDetailResponse.LocationDto();
            countryDto.setId(poll.getCountry().getId());
            countryDto.setName(poll.getCountry().getName());
            response.setCountry(countryDto);
        }
        if (poll.getState() != null) {
            PollDetailResponse.LocationDto stateDto = new PollDetailResponse.LocationDto();
            stateDto.setId(poll.getState().getId());
            stateDto.setName(poll.getState().getName());
            response.setState(stateDto);
        }
        if (poll.getDistrict() != null) {
            PollDetailResponse.LocationDto districtDto = new PollDetailResponse.LocationDto();
            districtDto.setId(poll.getDistrict().getId());
            districtDto.setName(poll.getDistrict().getName());
            response.setDistrict(districtDto);
        }

        return response;
    }

    @Transactional(readOnly = true)
    public List<UserPollSummary> getUserPolls(String auth0Id) {
        User user = userRepository.findByAuth0Id(auth0Id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<Poll> polls = pollRepository.findByCreatorId(user.getId());

        return polls.stream().map(poll -> {
            UserPollSummary summary = new UserPollSummary();
            summary.setId(poll.getId());
            summary.setPollId(poll.getPollId());
            summary.setTitle(poll.getTitle());
            summary.setStatus(poll.getStatus().name());
            summary.setStartTime(poll.getStartTime());
            summary.setEndTime(poll.getEndTime());
            // totalVotes would need a query or count
            summary.setTotalVotes(0L);
            return summary;
        }).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Page<Poll> getVotedPolls(String auth0Id, Pageable pageable) {
        User user = userRepository.findByAuth0Id(auth0Id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return pollRepository.findByVotedByUser(user.getId(), pageable);
    }

    @Transactional(readOnly = true)
    public List<UserPollSummary> getVotedPollSummaries(String auth0Id) {
        User user = userRepository.findByAuth0Id(auth0Id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<Vote> votes = voteRepository.findByUserId(user.getId());

        return votes.stream().map(vote -> {
            Poll poll = vote.getPoll();
            UserPollSummary summary = new UserPollSummary();
            summary.setId(poll.getId());
            summary.setPollId(poll.getPollId());
            summary.setTitle(poll.getTitle());
            summary.setStatus(poll.getStatus().name());
            summary.setStartTime(poll.getStartTime());
            summary.setEndTime(poll.getEndTime());
            summary.setTotalVotes(0L);
            return summary;
        }).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Page<PollDetailResponse> getPublicPolls(Pageable pageable) {
        Page<Poll> polls = pollRepository.findByStatusIn(
                        List.of(Poll.PollStatus.LIVE, Poll.PollStatus.UPCOMING, Poll.PollStatus.ENDED),
                        pageable);
        List<Long> pollIds = polls.getContent().stream().map(Poll::getId).toList();
        Map<Long, Long> voteCounts = pollIds.isEmpty()
                ? Map.of()
                : voteRepository.countByPollIds(pollIds).stream()
                        .collect(Collectors.toMap(PollVoteCount::getPollId, PollVoteCount::getTotalVotes));

        return polls.map(poll -> toPollDetailResponse(poll, voteCounts.getOrDefault(poll.getId(), 0L), false));
    }
}
