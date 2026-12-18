package com.polling.platform.service;

import com.polling.platform.dto.PollAnalyticsResponse;
import com.polling.platform.entity.Poll;
import com.polling.platform.entity.PollOption;
import com.polling.platform.repository.PollRepository;
import com.polling.platform.repository.VoteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AnalyticsService {
    private final PollRepository pollRepository;
    private final VoteRepository voteRepository;

    @Cacheable(value = "pollAnalytics", key = "#pollId")
    public PollAnalyticsResponse getPollAnalytics(String pollId) {
        Poll poll = pollRepository.findByPollId(pollId)
                .or(() -> parseNumericId(pollId).flatMap(pollRepository::findById))
                .orElseThrow(() -> new RuntimeException("Poll not found with pollId: " + pollId));
        List<PollOption> options = poll.getOptions();

        long totalVotes = voteRepository.countByPollId(pollId);
        if (poll.getPollId() == null || !poll.getPollId().equals(pollId)) {
            totalVotes = voteRepository.countByPollInternalId(poll.getId());
        }

        Map<String, Long> optionCounts = new HashMap<>();
        Map<String, Double> optionPercentages = new HashMap<>();

        for (PollOption option : options) {
            long count = poll.getPollId() != null && poll.getPollId().equals(pollId)
                    ? voteRepository.countByPollIdAndOptionId(pollId, option.getId())
                    : voteRepository.countByPollInternalIdAndOptionId(poll.getId(), option.getId());
            optionCounts.put(option.getOptionText(), count);
            double percentage = totalVotes > 0 ? (double) count / totalVotes * 100 : 0.0;
            optionPercentages.put(option.getOptionText(), percentage);
        }

        PollAnalyticsResponse response = new PollAnalyticsResponse();
        response.setPollId(pollId);
        response.setTotalVotes(totalVotes);
        response.setOptionVoteCounts(optionCounts);
        response.setOptionPercentages(optionPercentages);

        return response;
    }

    private java.util.Optional<Long> parseNumericId(String pollId) {
        try {
            return java.util.Optional.of(Long.parseLong(pollId));
        } catch (NumberFormatException ignored) {
            return java.util.Optional.empty();
        }
    }
}
