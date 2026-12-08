package com.ggits.academiccalendar.service;

import com.ggits.academiccalendar.dto.response.DashboardStatsResponse;
import com.ggits.academiccalendar.dto.response.DashboardStatsResponse.*;
import com.ggits.academiccalendar.enums.EventType;
import com.ggits.academiccalendar.model.AcademicCalendar;
import com.ggits.academiccalendar.model.CalendarEvent;
import com.ggits.academiccalendar.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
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
            "EXAM", "#ef4444",
            "WORKSHOP", "#3b82f6",
            "DEADLINE", "#f59e0b",
            "EVENT", "#8b5cf6",
            "HOLIDAY", "#10b981",
            "SEMINAR", "#06b6d4",
            "OTHER", "#6b7280");

    private static final DateTimeFormatter DISPLAY_FORMAT = DateTimeFormatter.ofPattern("dd MMM yyyy");

    public DashboardStatsResponse getStats(long calendarId) {
        LocalDate today = LocalDate.now();
        AcademicCalendar calendar = academicCalendarRepository.findById(calendarId)
                .orElseThrow(() -> new NoSuchElementException("Academic Calendar not found"));
        List<CalendarEvent> allEvents = eventRepository.findByCalendarIdOrderByStartDateAsc(calendarId);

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

        // long totalDepartments = departmentRepository.count();
         long departmentCount = calendar.getDepartment() != null ? 1 : 0; // If calendar is department-specific, count as 1, else 0       

        long totalWorkingDays = calculateWorkingDays(allEvents,calendar, today);

        long totalTeachingDays = calculateTeachingDays(allEvents,calendar, today);
        // ── Donut Chart ──────────────────────────────────
        Map<String, Long> eventTypeDistribution = allEvents.stream()
                .collect(Collectors.groupingBy(
                        e -> e.getEventType().name(),
                        Collectors.counting()));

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
                .totalDepartments(departmentCount) 
                .totalWorkingDays(totalWorkingDays)
                .totalTeachingDays(totalTeachingDays)
                .eventTypeDistribution(eventTypeDistribution)
                .upcomingEventsList(upcomingEventsList)
                .recentActivities(recentActivities)
                .build();
    }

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

        // long totalWorkingDays = calculateWorkingDays(allEvents, today);

        // long totalTeachingDays = calculateTeachingDays(allEvents, today);
        // ── Donut Chart ──────────────────────────────────
        Map<String, Long> eventTypeDistribution = allEvents.stream()
                .collect(Collectors.groupingBy(
                        e -> e.getEventType().name(),
                        Collectors.counting()));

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
                // .totalWorkingDays(totalWorkingDays)
                // .totalTeachingDays(totalTeachingDays)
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
                        ? e.getDepartment().getName()
                        : "All Departments")
                .startDate(e.getStartDate().format(DISPLAY_FORMAT))
                .endDate(e.getEndDate().format(DISPLAY_FORMAT))
                .status(e.getStatus().name())
                .build();
    }

    //calculates working days by excluding holidays of specific calendar
    private long calculateWorkingDays(List<CalendarEvent> events, AcademicCalendar calendar, LocalDate today) {

        AcademicCalendar cal = calendar;
        // List<AcademicCalendar> activeCalendars = academicCalendarRepository
        //         .findByStartDateLessThanEqualAndEndDateGreaterThanEqual(today, today);

        if (cal == null) {
            return 0L;
        }

        // AcademicCalendar cal = activeCalendars.get(0);

        LocalDate start = cal.getStartDate();
        LocalDate end = cal.getEndDate();

        long workingDays = start.datesUntil(end.plusDays(1))
                .filter(date -> date.getDayOfWeek() != DayOfWeek.SUNDAY)
                .filter(date -> events.stream()
                        .filter(event -> event.getEventType() == EventType.HOLIDAY)
                        .noneMatch(event -> !date.isBefore(event.getStartDate()) &&
                                !date.isAfter(event.getEndDate())))
                .count();

        return workingDays;
    }

    //calculates teaching days by excluding both holidays and exams
    private long calculateTeachingDays(List<CalendarEvent> events, AcademicCalendar calendar, LocalDate today) {

    AcademicCalendar cal = calendar;
    // List<AcademicCalendar> activeCalendars =
    //         academicCalendarRepository
    //                 .findByStartDateLessThanEqualAndEndDateGreaterThanEqual(today, today);

    if (cal == null) {
        return 0L;
    }

    LocalDate start = cal.getStartDate();
    LocalDate end = cal.getEndDate();

    return start.datesUntil(end.plusDays(1))
            .filter(date -> date.getDayOfWeek() != DayOfWeek.SUNDAY)
            .filter(date -> events.stream()
                    .filter(event ->
                            event.getEventType() == EventType.HOLIDAY ||
                            event.getEventType() == EventType.EXAM)
                    .noneMatch(event ->
                            !date.isBefore(event.getStartDate()) &&
                            !date.isAfter(event.getEndDate())))
            .count();
}

    private String timeAgo(LocalDateTime dateTime) {
        long minutes = ChronoUnit.MINUTES.between(dateTime, LocalDateTime.now());
        if (minutes < 60)
            return minutes + " minutes ago";
        long hours = minutes / 60;
        if (hours < 24)
            return hours + " hours ago";
        long days = hours / 24;
        if (days == 1)
            return "Yesterday";
        return days + " days ago";
    }
    
}