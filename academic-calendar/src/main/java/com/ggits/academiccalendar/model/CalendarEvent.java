package com.ggits.academiccalendar.model;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

import com.ggits.academiccalendar.enums.EventType;
import com.ggits.academiccalendar.enums.Semester;
import com.ggits.academiccalendar.enums.Status;
import com.ggits.academiccalendar.enums.Visibility;

import java.time.LocalDate;

@Entity
@Table(name = "calendar_events")
@NoArgsConstructor
@AllArgsConstructor
@Data
public class CalendarEvent {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "calendar_id")
    private AcademicCalendar calendar;

    @Column(nullable = false)
    private String title;
    
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EventType eventType;

    @Column(nullable = false)
    private LocalDate startDate;

    @Column(nullable = false)
    private LocalDate endDate;

    @Column(nullable = false)
    private LocalDate startTime;

    @Column(nullable = false)
    private LocalDate endTime;

    @Column(nullable = false)
    private boolean isAllDay;

    private String location;

    private String organizer;

    @ManyToOne
    @JoinColumn(name = "department_id")
    private Department department;

    @Enumerated(EnumType.STRING)   
    @Column(nullable = false)
    private Semester semester;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Visibility visibility;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status;

    private String reminder;
    private String repeatType;
    private String tags;
    private String attachmentUrl;
    private boolean sendNotification;

    @Column(updatable = false)
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
