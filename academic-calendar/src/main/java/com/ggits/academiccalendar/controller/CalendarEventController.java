package com.ggits.academiccalendar.controller;

import com.ggits.academiccalendar.dto.request.CalendarEventRequest;
import com.ggits.academiccalendar.dto.response.CalendarEventResponse;
import com.ggits.academiccalendar.service.CalendarEventService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/calendar-events")
@RequiredArgsConstructor
public class CalendarEventController {

    private final CalendarEventService service;

    // POST /api/calendar-events
    @PostMapping
    public ResponseEntity<CalendarEventResponse> create(
            @RequestBody CalendarEventRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.create(request));
    }

    // GET /api/calendar-events
    @GetMapping
    public ResponseEntity<List<CalendarEventResponse>> getAll() {
        return ResponseEntity.ok(service.getAll());
    }

    // GET /api/calendar-events/calendar/{calendarId}
    @GetMapping("/calendar/{calendarId}")
    public ResponseEntity<List<CalendarEventResponse>> getByCalendar(
            @PathVariable Long calendarId) {
        return ResponseEntity.ok(service.getByCalendarId(calendarId));
    }

    // GET /api/calendar-events/{id}
    @GetMapping("/{id}")
    public ResponseEntity<CalendarEventResponse> getById(
            @PathVariable Long id) {
        return ResponseEntity.ok(service.getById(id));
    }

    // GET /api/calendar-events/filter?calendarId={id}&departmentId={id}
    // GET /api/calendar-events/filter?calendarId={id} (departmentId null = global
    // calendar)
    @GetMapping("/filter")
    public ResponseEntity<List<CalendarEventResponse>> getFiltered(
            @RequestParam Long calendarId,
            @RequestParam(required = false) Long departmentId) {
        return ResponseEntity.ok(
                service.getFilteredEvents(calendarId, departmentId));
    }

    // PUT /api/calendar-events/{id}
    @PutMapping("/{id}")
    public ResponseEntity<CalendarEventResponse> update(
            @PathVariable Long id,
            @RequestBody CalendarEventRequest request) {
        return ResponseEntity.ok(service.update(id, request));
    }

    // DELETE /api/calendar-events/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}