package com.polling.platform.repository;

import com.polling.platform.entity.Poll;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;

public interface PollRepository extends JpaRepository<Poll, Long> {
    List<Poll> findByStatus(Poll.PollStatus status);
    long countByStatus(Poll.PollStatus status);
    List<Poll> findByCreatorId(Long creatorId);
    Page<Poll> findByStatus(Poll.PollStatus status, Pageable pageable);
    Page<Poll> findByStatusIn(List<Poll.PollStatus> statuses, Pageable pageable);

    @Query(
        value = "SELECT v.poll FROM Vote v WHERE v.user.id = :userId",
        countQuery = "SELECT COUNT(v) FROM Vote v WHERE v.user.id = :userId"
    )
    Page<Poll> findByVotedByUser(Long userId, Pageable pageable);

    java.util.Optional<Poll> findByPollId(String pollId);
}
