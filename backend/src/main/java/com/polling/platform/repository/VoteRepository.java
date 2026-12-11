package com.polling.platform.repository;

import com.polling.platform.entity.Vote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;
import java.util.Optional;

public interface VoteRepository extends JpaRepository<Vote, Long> {
    Optional<Vote> findByPollIdAndUserId(Long pollId, Long userId);
    boolean existsByPollIdAndUserId(Long pollId, Long userId);
    List<Vote> findByUserId(Long userId);
    Page<Vote> findByUserId(Long userId, Pageable pageable);

    @Query("SELECT COUNT(v) FROM Vote v WHERE v.poll.id = :pollId")
    long countByPollId(Long pollId);

    @Query("SELECT COUNT(v) FROM Vote v WHERE v.poll.id = :pollId AND v.option.id = :optionId")
    long countByPollIdAndOptionId(Long pollId, Long optionId);
}
