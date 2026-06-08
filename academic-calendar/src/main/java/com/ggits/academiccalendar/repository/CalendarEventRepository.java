package com.ggits.academiccalendar.repository;
import com.ggits.academiccalendar.model.CalendarEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
public interface CalendarEventRepository  extends JpaRepository<CalendarEvent, Long> {

    List<CalendarEvent> findAllByOrderByStartDateAsc();
    List<CalendarEvent> findByCalendarIdOrderByStartDateAsc(Long calendarId);

    @Query("""
    SELECT e FROM CalendarEvent e
    WHERE e.calendar.id = :calendarId
    AND (
        e.department IS NULL
        OR :departmentId IS NULL
        OR e.department.id = :departmentId
    )
    ORDER BY e.startDate ASC
    """)
List<CalendarEvent> findByCalendarIdAndDepartmentFilter(
    @Param("calendarId") Long calendarId,
    @Param("departmentId") Long departmentId);
}
