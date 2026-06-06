package com.ggits.academiccalendar.service;

import com.ggits.academiccalendar.dto.response.DashboardStatsResponse;
import com.ggits.academiccalendar.dto.response.DashboardStatsResponse.*;
import com.ggits.academiccalendar.enums.EventType;
import com.ggits.academiccalendar.model.CalendarEvent;
import com.ggits.academiccalendar.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final CalendarEventRepository eventRepository;
    private final DepartmentRepository departmentRepository;
    private final ActivityLogRepository activityLogRepository;
    private final AcademicCalendarRepository academicCalendarRepository;

    private static final Map<String, String> EVENT_COLORS = Map.of(
        "EXAM",     "#ef4444",
        "WORKSHOP", "#3b82f6",
        "DEADLINE", "#f59e0b",
        "EVENT",    "#8b5cf6",
        "HOLIDAY",  "#10b981",
        "SEMINAR",  "#06b6d4",
        "OTHER",    "#6b7280"
    );

    private static final DateTimeFormatter DISPLAY_FORMAT =
        DateTimeFormatter.ofPattern("dd MMM yyyy");

    public DashboardStatsResponse getStats() {
        LocalDate today = LocalDate.now();
        List<CalendarEvent> allEvents = eventRepository.findAll();

        // ── Stat Cards ──────────────────────────────────
        long totalEvents = allEvents.size();

        long upcomingEvents = allEvents.stream()
            .filter(e -> e.getStartDate().isAfter(today))
            .count();

        long examsScheduled = allEvents.stream()
            .filter(e -> e.getEventType() == EventType.EXAM)
            .count();

        long totalHolidays = allEvents.stream()
            .filter(e -> e.getEventType() == EventType.HOLIDAY)
            .count();

        long totalDepartments = departmentRepository.count();

        long totalWorkingDays = calculateWorkingDays(allEvents, today);

        // ── Donut Chart ──────────────────────────────────
        Map<String, Long> eventTypeDistribution = allEvents.stream()
            .collect(Collectors.groupingBy(
                e -> e.getEventType().name(),
                Collectors.counting()
            ));

        // ── Upcoming Events Table (next 10) ──────────────
        List<UpcomingEventDto> upcomingEventsList = allEvents.stream()
            .filter(e -> !e.getStartDate().isBefore(today))
            .sorted(Comparator.comparing(CalendarEvent::getStartDate))
            .limit(10)
            .map(this::toUpcomingDto)
            .collect(Collectors.toList());

        // ── Recent Activities (last 5) ────────────────────
        List<RecentActivityDto> recentActivities = activityLogRepository
            .findTop5ByOrderByTimestampDesc()
            .stream()
            .map(log -> RecentActivityDto.builder()
                .title(log.getMessage())
                .performedBy(log.getPerformedBy())
                .time(timeAgo(log.getTimestamp()))
                .actionType(log.getActionType())
                .build())
            .collect(Collectors.toList());

        return DashboardStatsResponse.builder()
            .totalEvents(totalEvents)
            .upcomingEvents(upcomingEvents)
            .examsScheduled(examsScheduled)
            .totalHolidays(totalHolidays)
            .totalDepartments(totalDepartments)
            .totalWorkingDays(totalWorkingDays)
            .eventTypeDistribution(eventTypeDistribution)
            .upcomingEventsList(upcomingEventsList)
            .recentActivities(recentActivities)
            .build();
    }

    // ── Private Helpers ───────────────────────────────────

    private UpcomingEventDto toUpcomingDto(CalendarEvent e) {
        return UpcomingEventDto.builder()
            .id(e.getId())
            .title(e.getTitle())
            .eventType(e.getEventType().name())
            .eventColor(EVENT_COLORS.getOrDefault(e.getEventType().name(), "#6b7280"))
            .departmentName(e.getDepartment() != null
                ? e.getDepartment().getName() : "All Departments")
            .startDate(e.getStartDate().format(DISPLAY_FORMAT))
            .endDate(e.getEndDate().format(DISPLAY_FORMAT))
            .status(e.getStatus().name())
            .build();
    }

    private long calculateWorkingDays(List<CalendarEvent> events, LocalDate today) {
        // Active calendar ke liye working days calculate karo
        // Total days - Sundays - Holiday events
       return academicCalendarRepository
        .findFirstByStartDateLessThanEqualAndEndDateGreaterThanEqualOrderByStartDateDesc(today, today)
        .map(cal -> {
            LocalDate start = cal.getStartDate();
            LocalDate end = cal.getEndDate();

            // Total days in range
            long totalDays = ChronoUnit.DAYS.between(start, end) + 1;

            // Sundays in range
            long sundays = start.datesUntil(end.plusDays(1))
                .filter(d -> d.getDayOfWeek().getValue() == 7)
                .count();

            // Holiday events in range
            long holidays = events.stream()
                .filter(e -> e.getEventType() == EventType.HOLIDAY)
                .filter(e -> !e.getStartDate().isBefore(start)
                          && !e.getEndDate().isAfter(end))
                .count();

            return totalDays - sundays - holidays;
        })
        .orElse(0L); // No active calendar → 0
}
    

    private String timeAgo(LocalDateTime dateTime) {
        long minutes = ChronoUnit.MINUTES.between(dateTime, LocalDateTime.now());
        if (minutes < 60) return minutes + " minutes ago";
        long hours = minutes / 60;
        if (hours < 24) return hours + " hours ago";
        long days = hours / 24;
        if (days == 1) return "Yesterday";
        return days + " days ago";
    }
}