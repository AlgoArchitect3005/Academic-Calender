package com.ggits.academiccalendar.service;

import com.ggits.academiccalendar.dto.request.CalendarEventRequest;
import com.ggits.academiccalendar.dto.response.CalendarEventResponse;
import com.ggits.academiccalendar.enums.Semester;
import com.ggits.academiccalendar.exception.ResourceNotFoundException;
import com.ggits.academiccalendar.model.AcademicCalendar;
import com.ggits.academiccalendar.model.CalendarEvent;
import com.ggits.academiccalendar.repository.AcademicCalendarRepository;
import com.ggits.academiccalendar.repository.CalendarEventRepository;
import com.ggits.academiccalendar.repository.DepartmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CalendarEventService {

    private final CalendarEventRepository eventRepository;
    private final AcademicCalendarRepository calendarRepository;
    private final DepartmentRepository departmentRepository;

    // Color mapping
    private static final Map<String, String> EVENT_COLORS = Map.of(
            "EXAM", "#ef4444",
            "WORKSHOP", "#3b82f6",
            "DEADLINE", "#f59e0b",
            "EVENT", "#8b5cf6",
            "HOLIDAY", "#10b981",
            "SEMINAR", "#06b6d4",
            "OTHER", "#6b7280");

    // ─── CREATE ───────────────────────────────────────────────
    public CalendarEventResponse create(CalendarEventRequest request) {
        CalendarEvent event = buildEvent(new CalendarEvent(), request);
        return toResponse(eventRepository.save(event));
    }

    // ─── GET ALL ──────────────────────────────────────────────
    public List<CalendarEventResponse> getAll() {
        return eventRepository.findAllByOrderByStartDateAsc()
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // ─── GET BY CALENDAR ID ───────────────────────────────────
    public List<CalendarEventResponse> getByCalendarId(Long calendarId) {
        return eventRepository.findByCalendarIdOrderByStartDateAsc(calendarId)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // ─── GET BY ID ────────────────────────────────────────────
    public CalendarEventResponse getById(Long id) {
        return toResponse(findOrThrow(id));
    }

    // ─── GET FILTERED EVENTS ─────────────────────────────────
    public List<CalendarEventResponse> getFilteredEvents(
        Long calendarId, Long departmentId) {

    // Calendar ki semesters fetch karo
    AcademicCalendar calendar = calendarRepository
        .findById(calendarId)
        .orElseThrow(() -> new ResourceNotFoundException(
            "Calendar not found: " + calendarId));

    List<Semester> calendarSemesters = calendar.getSemesters();

    return eventRepository
        .findByCalendarIdAndDepartmentFilter(
            calendarId, departmentId, calendarSemesters)
        .stream()
        .map(this::toResponse)
        .collect(Collectors.toList());
}

    // ─── UPDATE ───────────────────────────────────────────────
    public CalendarEventResponse update(Long id, CalendarEventRequest request) {
        CalendarEvent existing = findOrThrow(id);
        buildEvent(existing, request);
        return toResponse(eventRepository.save(existing));
    }

    // ─── DELETE ───────────────────────────────────────────────
    public void delete(Long id) {
        eventRepository.delete(findOrThrow(id));
    }

    // ─── PRIVATE HELPERS ──────────────────────────────────────

    private CalendarEvent buildEvent(CalendarEvent event, CalendarEventRequest req) {
        event.setCalendar(
                calendarRepository.findById(req.getCalendarId())
                        .orElseThrow(() -> new ResourceNotFoundException(
                                "Academic Calendar not found: " + req.getCalendarId())));
        event.setTitle(req.getTitle());
        event.setDescription(req.getDescription());
        event.setEventType(req.getEventType());
        event.setStartDate(req.getStartDate());
        event.setEndDate(req.getEndDate());
        event.setStartTime(req.getStartTime());
        event.setEndTime(req.getEndTime());
        event.setAllDay(req.isAllDay());
        event.setLocation(req.getLocation());
        event.setOrganizer(req.getOrganizer());
        event.setDepartment(
                req.getDepartmentId() != null
                        ? departmentRepository.findById(req.getDepartmentId())
                                .orElseThrow(() -> new ResourceNotFoundException(
                                        "Department not found: " + req.getDepartmentId()))
                        : null);
        event.setSemesters(req.getSemesters());
        event.setVisibility(req.getVisibility());
        event.setStatus(req.getStatus());
        event.setReminder(req.getReminder());
        event.setRepeatType(req.getRepeatType());
        event.setTags(req.getTags());
        event.setAttachmentUrl(req.getAttachmentUrl());
        event.setSendNotification(req.isSendNotification());
        return event;
    }

    private CalendarEvent findOrThrow(Long id) {
        return eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Calendar Event not found with id: " + id));
    }

    private CalendarEventResponse toResponse(CalendarEvent e) {
        return CalendarEventResponse.builder()
                .id(e.getId())
                .calendarId(e.getCalendar().getId())
                .calendarTitle(e.getCalendar().getTitle())
                .title(e.getTitle())
                .description(e.getDescription())
                .eventType(e.getEventType())
                .eventColor(EVENT_COLORS.getOrDefault(
                        e.getEventType().name(), "#6b7280"))
                .startDate(e.getStartDate())
                .endDate(e.getEndDate())
                .startTime(e.getStartTime())
                .endTime(e.getEndTime())
                .isAllDay(e.isAllDay())
                .location(e.getLocation())
                .organizer(e.getOrganizer())
                .departmentId(e.getDepartment() != null ? e.getDepartment().getId() : null)
                .departmentName(e.getDepartment() != null ? e.getDepartment().getName() : "All Departments")
                .semesters(e.getSemesters())
                .visibility(e.getVisibility())
                .status(e.getStatus())
                .reminder(e.getReminder())
                .repeatType(e.getRepeatType())
                .tags(e.getTags())
                .attachmentUrl(e.getAttachmentUrl())
                .sendNotification(e.isSendNotification())
                .createdAt(e.getCreatedAt())
                .updatedAt(e.getUpdatedAt())
                .build();
    }
}