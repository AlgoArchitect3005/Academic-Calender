package com.ggits.academiccalendar.dto.response;

import com.ggits.academiccalendar.enums.Semester;
import lombok.Data;
import lombok.Builder;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
public class AcademicCalendarResponse {

      private Long id;
      private String academicYear;
      private String title;
      private Semester semester;
      private LocalDate startDate;
      private LocalDate endDate;
      private LocalDateTime createdAt;
}
