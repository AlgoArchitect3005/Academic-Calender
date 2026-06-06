package com.ggits.academiccalendar.dto.response;

import com.ggits.academiccalendar.enums.Semester;
import lombok.Data;
import lombok.Builder;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data @Builder
public class AcademicCalendarResponse {
    private Long id;
    private String title;
    private String academicYear;
    private String course;
    private String session;
    private Long departmentId;          // NEW
    private String departmentName;      // NEW — frontend ke liye
    private List<Semester> semesters;   // NEW
    private LocalDate startDate;
    private LocalDate endDate;
    private LocalDateTime createdAt;
}