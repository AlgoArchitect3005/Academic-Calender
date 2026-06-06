package com.ggits.academiccalendar.dto.request;
import lombok.Data;
import java.time.LocalDate;
import java.util.List;
import com.ggits.academiccalendar.enums.Semester;
@Data
public class AcademicCalendarRequest {
    private String title;
    private String academicYear;        
    private String course;              // NEW
    private String session;             // NEW e.g. "2025-26"
    private Long departmentId;          // NEW — nullable
    private List<Semester> semesters;   // NEW — replaces single semester
    private LocalDate startDate;
    private LocalDate endDate;
}
