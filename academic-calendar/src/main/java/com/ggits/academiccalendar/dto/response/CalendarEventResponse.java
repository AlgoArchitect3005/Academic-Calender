package com.ggits.academiccalendar.dto.response;

import com.ggits.academiccalendar.enums.*;
import lombok.Builder;
import lombok.Data;
import java.time.*;
import java.util.List;

@Data
@Builder
public class CalendarEventResponse {
    private Long id;
    private Long calendarId;
    private String calendarTitle;
    private String title;
    private String description;
    private EventType eventType;
    private String eventColor;        // frontend ke liye color
    private LocalDate startDate;
    private LocalDate endDate;
    private LocalTime startTime;
    private LocalTime endTime;
    private boolean isAllDay;
    private String location;
    private String organizer;
    private Long departmentId;
    private String departmentName;
    private List<Semester> semesters;
    private Visibility visibility;
    private Status status;
    private String reminder;
    private String repeatType;
    private String tags;
    private String attachmentUrl;
    private boolean sendNotification;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}