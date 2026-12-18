package com.polling.platform.service;

import com.polling.platform.entity.Poll;
import com.polling.platform.entity.PollOption;
import com.polling.platform.entity.User;
import com.polling.platform.entity.Vote;
import com.polling.platform.repository.PollOptionRepository;
import com.polling.platform.repository.PollRepository;
import com.polling.platform.repository.UserRepository;
import com.polling.platform.repository.VoteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class VotingService {
    private final VoteRepository voteRepository;
    private final PollRepository pollRepository;
    private final UserRepository userRepository;
    private final PollOptionRepository pollOptionRepository;

    @Transactional
    @CacheEvict(value = "pollAnalytics", key = "#pollId")
    public void castVote(String pollId, Long optionId, String auth0Id) {
        Poll poll = pollRepository.findByPollId(pollId)
                .or(() -> parseNumericId(pollId).flatMap(pollRepository::findById))
                .orElseThrow(() -> new RuntimeException("Poll not found with pollId: " + pollId));

        if (voteRepository.findByPollIdAndUserId(poll.getId(), getUserId(auth0Id)).isPresent()) {
            throw new RuntimeException("User already voted on this poll");
        }

        if (poll.getStatus() != Poll.PollStatus.LIVE) {
            throw new RuntimeException("Poll is not active");
        }

        PollOption option = pollOptionRepository.findById(optionId).orElseThrow();
        User user = userRepository.findByAuth0Id(auth0Id).orElseThrow();

        Vote vote = new Vote();
        vote.setPoll(poll);
        vote.setOption(option);
        vote.setUser(user);

        voteRepository.save(vote);
    }

    private Long getUserId(String auth0Id) {
        return userRepository.findByAuth0Id(auth0Id).orElseThrow().getId();
    }

    private java.util.Optional<Long> parseNumericId(String pollId) {
        try {
            return java.util.Optional.of(Long.parseLong(pollId));
        } catch (NumberFormatException ignored) {
            return java.util.Optional.empty();
        }
    }
}
