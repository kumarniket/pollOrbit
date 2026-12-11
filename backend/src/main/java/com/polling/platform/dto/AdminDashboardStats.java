package com.polling.platform.dto;

import lombok.Data;

@Data
public class AdminDashboardStats {
    private long totalUsers;
    private long totalPolls;
    private long livePolls;
    private long endedPolls;
    private long totalVotes;
}
