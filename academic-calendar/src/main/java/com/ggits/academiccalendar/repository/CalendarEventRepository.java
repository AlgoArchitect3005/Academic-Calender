package com.ggits.academiccalendar.repository;
import com.ggits.academiccalendar.model.CalendarEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface CalendarEventRepository  extends JpaRepository<CalendarEvent, Long> {

    List<CalendarEvent> findAllByOrderByStartDateAsc();
    List<CalendarEvent> findByCalendarIdOrderByStartDateAsc(Long calendarId);
}
