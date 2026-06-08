package com.ggits.academiccalendar.dto.response;

import lombok.Builder;
import lombok.Data;
import java.util.List;
import java.util.Map;

@Data
@Builder
public class DashboardStatsResponse {

    // ── Stat Cards ──────────────────────────────────────
    private long totalEvents;
    private long upcomingEvents;
    private long examsScheduled;
    private long totalHolidays;
    private long totalDepartments;
    private long totalWorkingDays;
    private long totalTeachingDays;

    // ── Donut Chart ──────────────────────────────────────
    private Map<String, Long> eventTypeDistribution;
    // { "EXAM": 34, "WORKSHOP": 28, ... }

    // ── Upcoming Events Table ────────────────────────────
    private List<UpcomingEventDto> upcomingEventsList;

    // ── Recent Activities ────────────────────────────────
    private List<RecentActivityDto> recentActivities;

    // ── Nested DTOs ──────────────────────────────────────
    @Data
    @Builder
    public static class UpcomingEventDto {
        private Long id;
        private String title;
        private String eventType;
        private String eventColor;
        private String departmentName;
        private String startDate;
        private String endDate;
        private String status;
    }

    @Data
    @Builder
    public static class RecentActivityDto {
        private String title;
        private String performedBy;
        private String time;        // "2 hours ago"
        private String actionType;  // CREATED, UPDATED, PUBLISHED, DELETED
    }
}