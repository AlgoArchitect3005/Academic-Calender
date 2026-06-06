package com.ggits.academiccalendar.model;

import com.ggits.academiccalendar.enums.*;
import jakarta.persistence.*;
import lombok.*;
import java.time.*;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "calendar_events")
public class CalendarEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "calendar_id", nullable = false)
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

    private LocalTime startTime;  // ← LocalTime (fix)
    private LocalTime endTime;    // ← LocalTime (fix)

    @Column(name = "is_all_day", nullable = false)
    private boolean allDay;

    private String location;
    private String organizer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "department_id", nullable = true)
    private Department department;  // NULL = All Departments

    // ── Multiple Semesters ──────────────────────────
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(
        name = "event_semesters",
        joinColumns = @JoinColumn(name = "event_id")
    )
    @Enumerated(EnumType.STRING)
    @Column(name = "semester")
    private List<Semester> semesters;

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