package com.ggits.academiccalendar.dto.request;
import lombok.Data;
import java.time.LocalDate;
import com.ggits.academiccalendar.enums.Semester;
@Data
public class AcademicCalendarRequest {

    private String academicYear;
    private String title;
    private Semester semester;    
    private LocalDate startDate;
    private LocalDate endDate;
}
