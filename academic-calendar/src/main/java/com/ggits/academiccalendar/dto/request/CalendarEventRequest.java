package com.ggits.academiccalendar.dto.request;

import com.ggits.academiccalendar.enums.*;
import lombok.Data;
import java.time.*;
import java.util.List;

@Data
public class CalendarEventRequest {
    private Long calendarId;
    private String title;
    private String description;
    private EventType eventType;
    private LocalDate startDate;
    private LocalDate endDate;
    private LocalTime startTime;
    private LocalTime endTime;
    private boolean allDay;
    private String location;
    private String organizer;
    private Long departmentId;       // nullable — null = All Departments
    private List<Semester> semesters;
    private Visibility visibility;
    private Status status;
    private String reminder;
    private String repeatType;
    private String tags;
    private String attachmentUrl;
    private boolean sendNotification;
}