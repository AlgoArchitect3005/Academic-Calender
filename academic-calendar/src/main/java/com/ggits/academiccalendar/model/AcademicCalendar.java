package com.ggits.academiccalendar.model;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

import com.ggits.academiccalendar.enums.Semester;

import java.time.LocalDate;
@Entity
@Table(name = "academic_calendars")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class AcademicCalendar {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String academicYear;

    @Column(nullable = false)
    private String course;              // NEW

    @Column(nullable = false)
    private String session;             // NEW e.g. "2025-26"

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "department_id", nullable = true)
    private Department department;      // NEW — NULL = Global

    // REMOVED: single semester field
    // ADDED: list of semesters
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(
        name = "calendar_semesters",
        joinColumns = @JoinColumn(name = "calendar_id")
    )
    @Enumerated(EnumType.STRING)
    @Column(name = "semester")
    private List<Semester> semesters;   // NEW — multiple semesters

    @Column(nullable = false)
    private LocalDate startDate;

    @Column(nullable = false)
    private LocalDate endDate;

    @Column(updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}