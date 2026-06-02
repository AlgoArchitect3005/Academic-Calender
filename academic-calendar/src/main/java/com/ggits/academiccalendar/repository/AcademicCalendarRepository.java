package com.ggits.academiccalendar.repository;

import com.ggits.academiccalendar.model.AcademicCalendar;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface AcademicCalendarRepository extends JpaRepository<AcademicCalendar, Long> {

    // Get all sorted by startDate descending
    List<AcademicCalendar> findAllByOrderByStartDateDesc();

    // Active calendar — today falls between startDate and endDate
    Optional<AcademicCalendar> findFirstByStartDateLessThanEqualAndEndDateGreaterThanEqualOrderByStartDateDesc(
            LocalDate start, LocalDate end);

    // Overlap check — exclude current record on update
    @Query("""
            SELECT c FROM AcademicCalendar c
            WHERE c.startDate <= :endDate
            AND c.endDate >= :startDate
            AND (:excludeId IS NULL OR c.id <> :excludeId)
            """)
    List<AcademicCalendar> findOverlapping(
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate,
            @Param("excludeId") Long excludeId);
}