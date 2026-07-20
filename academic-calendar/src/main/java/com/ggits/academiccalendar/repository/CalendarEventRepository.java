package com.ggits.academiccalendar.repository;
import com.ggits.academiccalendar.enums.Semester;
import com.ggits.academiccalendar.model.CalendarEvent;

import jakarta.transaction.Transactional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
public interface CalendarEventRepository  extends JpaRepository<CalendarEvent, Long> {

    List<CalendarEvent> findAllByOrderByStartDateAsc();
    List<CalendarEvent> findByCalendarIdOrderByStartDateAsc(Long calendarId);
    @Transactional
    void deleteByCalendarId(Long calendarId);

  @Query("""
    SELECT DISTINCT e FROM CalendarEvent e
    WHERE (
        (
            e.calendar.id = :calendarId
            AND (
                e.department IS NULL
                OR :departmentId IS NULL
                OR e.department.id = :departmentId
            )
            AND (
                :#{#semesters.size()} = 0
                OR EXISTS (
                    SELECT s FROM CalendarEvent e2
                    JOIN e2.semesters s
                    WHERE e2.id = e.id
                    AND s IN :semesters
                )
            )
        )
        OR (
            e.department IS NULL
            AND NOT EXISTS (
                SELECT s FROM CalendarEvent e2
                JOIN e2.semesters s
                WHERE e2.id = e.id
            )
        )
    )
    ORDER BY e.startDate ASC
    """)
List<CalendarEvent> findByCalendarIdAndDepartmentFilter(
    @Param("calendarId") Long calendarId,
    @Param("departmentId") Long departmentId,
    @Param("semesters") List<Semester> semesters);
}
