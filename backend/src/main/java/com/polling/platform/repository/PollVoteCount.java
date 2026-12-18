package com.polling.platform.repository;

public interface PollVoteCount {
    String getPollId();

    Long getTotalVotes();
}
