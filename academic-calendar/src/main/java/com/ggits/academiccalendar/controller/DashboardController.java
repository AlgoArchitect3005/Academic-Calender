package com.ggits.academiccalendar.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import com.ggits.academiccalendar.dto.response.DashboardStatsResponse;
import com.ggits.academiccalendar.service.DashboardService;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService service;

    // GET /api/dashboard/stats/{calendarId}
    @GetMapping("/stats/{calendarId}")
    public ResponseEntity<DashboardStatsResponse> getStats(@PathVariable Long calendarId) {
        return ResponseEntity.ok(service.getStats(calendarId));
    }

    // GET /api/dashboard/stats
    @GetMapping("/stats")
    public ResponseEntity<DashboardStatsResponse> getStats() {
        return ResponseEntity.ok(service.getStats());
    }
}
