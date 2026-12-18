package com.polling.platform.repository;

import com.polling.platform.entity.Vote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface VoteRepository extends JpaRepository<Vote, Long> {
    Optional<Vote> findByPollIdAndUserId(Long pollId, Long userId);

    @Query("SELECT CASE WHEN COUNT(v) > 0 THEN true ELSE false END FROM Vote v WHERE v.poll.pollId = :pollId AND v.user.id = :userId")
    boolean existsByPollIdAndUserId(@Param("pollId") String pollId, @Param("userId") Long userId);

    List<Vote> findByUserId(Long userId);
    Page<Vote> findByUserId(Long userId, Pageable pageable);

    @Query("SELECT v.poll.id AS pollId, COUNT(v) AS totalVotes FROM Vote v WHERE v.poll.id IN :pollIds GROUP BY v.poll.id")
    List<PollVoteCount> countByPollIds(@Param("pollIds") List<Long> pollIds);

    @Query("SELECT COUNT(v) FROM Vote v WHERE v.poll.pollId = :pollId")
    long countByPollId(@Param("pollId") String pollId);

    @Query("SELECT COUNT(v) FROM Vote v WHERE v.poll.pollId = :pollId AND v.option.id = :optionId")
    long countByPollIdAndOptionId(@Param("pollId") String pollId, @Param("optionId") Long optionId);

    @Query("SELECT COUNT(v) FROM Vote v WHERE v.poll.id = :pollId")
    long countByPollInternalId(@Param("pollId") Long pollId);

    @Query("SELECT COUNT(v) FROM Vote v WHERE v.poll.id = :pollId AND v.option.id = :optionId")
    long countByPollInternalIdAndOptionId(@Param("pollId") Long pollId, @Param("optionId") Long optionId);
}