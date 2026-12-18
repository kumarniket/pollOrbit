package com.polling.platform.service;

import com.polling.platform.dto.AdminDashboardStats;
import com.polling.platform.dto.UserPollSummary;
import com.polling.platform.entity.Poll;
import com.polling.platform.entity.User;
import com.polling.platform.repository.PollRepository;
import com.polling.platform.repository.UserRepository;
import com.polling.platform.repository.VoteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {
    private final UserRepository userRepository;
    private final PollRepository pollRepository;
    private final VoteRepository voteRepository;

    public AdminDashboardStats getDashboardStats() {
        AdminDashboardStats stats = new AdminDashboardStats();
        stats.setTotalUsers(userRepository.count());
        stats.setTotalPolls(pollRepository.count());
        stats.setLivePolls(pollRepository.countByStatus(Poll.PollStatus.LIVE));
        stats.setEndedPolls(pollRepository.countByStatus(Poll.PollStatus.ENDED));
        stats.setTotalVotes(voteRepository.count());
        return stats;
    }

    public Page<User> getAllUsers(Pageable pageable) {
        return userRepository.findAll(pageable);
    }

    @Transactional
    public void suspendUser(Long userId) {
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        // In a real app, you might have an 'enabled' or 'suspended' field
        // For now, we'll just log or could add a status field to User entity
    }

    public Page<Poll> getAllPolls(Pageable pageable) {
        return pollRepository.findAll(pageable);
    }

    @Transactional
    public void deletePoll(Long pollId) {
        pollRepository.deleteById(pollId);
    }

    public List<UserPollSummary> getPollsByUser(Long userId) {
        return pollRepository.findByCreatorId(userId).stream().map(poll -> {
            UserPollSummary summary = new UserPollSummary();
            summary.setId(poll.getId());
            summary.setPollId(poll.getPollId());
            summary.setTitle(poll.getTitle());
            summary.setStatus(poll.getStatus().name());
            summary.setStartTime(poll.getStartTime());
            summary.setEndTime(poll.getEndTime());
            summary.setTotalVotes(0L); // Would need vote count query
            return summary;
        }).collect(Collectors.toList());
    }
}
