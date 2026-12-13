package com.polling.platform.entity;

public enum PollCategory {
    TECHNOLOGY("Technology"),
    POLITICS("Politics"),
    ENTERTAINMENT("Entertainment"),
    SPORTS("Sports"),
    BUSINESS("Business"),
    SCIENCE("Science"),
    LIFESTYLE("Lifestyle");

    private final String displayName;

    PollCategory(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}
