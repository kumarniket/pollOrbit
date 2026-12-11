package com.polling.platform.scheduler;

import com.polling.platform.entity.Poll;
import com.polling.platform.repository.PollRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import java.time.Instant;
import java.util.List;

@Component
@RequiredArgsConstructor
public class PollScheduler {
    private final PollRepository pollRepository;

    @Scheduled(fixedRate = 60000) // Every minute
    public void updatePollStatuses() {
        Instant now = Instant.now();
        List<Poll> allPolls = pollRepository.findAll();

        for (Poll poll : allPolls) {
            if (poll.getStatus() == Poll.PollStatus.UPCOMING && now.isAfter(poll.getStartTime())) {
                poll.setStatus(Poll.PollStatus.LIVE);
                pollRepository.save(poll);
            } else if (poll.getStatus() == Poll.PollStatus.LIVE && now.isAfter(poll.getEndTime())) {
                poll.setStatus(Poll.PollStatus.ENDED);
                pollRepository.save(poll);
            }
        }
    }
}
