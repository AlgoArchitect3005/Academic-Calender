package com.ggits.academiccalendar.controller;

import com.ggits.academiccalendar.dto.request.AcademicCalendarRequest;
import com.ggits.academiccalendar.dto.response.AcademicCalendarResponse;
import com.ggits.academiccalendar.service.AcademicCalendarService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/academic-calendars")
@RequiredArgsConstructor
public class AcademicCalendarController {

    private final AcademicCalendarService service;

    // ─── CREATE ───────────────────────────────────────────────
    // POST /api/academic-calendars
    @PostMapping
    // @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AcademicCalendarResponse> create(
            @RequestBody AcademicCalendarRequest request) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(service.create(request));
    }

    // ─── GET ALL ──────────────────────────────────────────────
    // GET /api/academic-calendars
    @GetMapping
    // @PreAuthorize("hasAnyRole('ADMIN', 'STUDENT')")
    public ResponseEntity<List<AcademicCalendarResponse>> getAll() {
        return ResponseEntity.ok(service.getAll());
    }

    // ─── GET ACTIVE ───────────────────────────────────────────
    // GET /api/academic-calendars/active
    @GetMapping("/active")
    // @PreAuthorize("hasAnyRole('ADMIN', 'STUDENT')")
    public ResponseEntity < List <AcademicCalendarResponse>> getActive() {
        return ResponseEntity.ok(service.getActive());
    }

    // ─── GET BY ID ────────────────────────────────────────────
    // GET /api/academic-calendars/{id}
    @GetMapping("/{id}")
    // @PreAuthorize("hasAnyRole('ADMIN', 'STUDENT')")
    public ResponseEntity<AcademicCalendarResponse> getById(
            @PathVariable Long id) {
        return ResponseEntity.ok(service.getById(id));
    }

    // ─── UPDATE ───────────────────────────────────────────────
    // PUT /api/academic-calendars/{id}
    @PutMapping("/{id}")
    // @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AcademicCalendarResponse> update(
            @PathVariable Long id,
            @RequestBody AcademicCalendarRequest request) {
        return ResponseEntity.ok(service.update(id, request));
    }

    // ─── DELETE ───────────────────────────────────────────────
    // DELETE /api/academic-calendars/{id}
    @DeleteMapping("/{id}")
    // @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}